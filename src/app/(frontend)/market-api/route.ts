import { APIError, getPayload } from 'payload'
import config from '@payload-config'
import { appAuth } from '@/lib/app-auth'
import { accountData, accountView } from '@/lib/market-data'
import { categories, conditions, couriers } from '@/lib/market-options'

const fail = (message: string, status = 400) => Response.json({ error: message }, { status })
const ok = (message: string) => Response.json({ message })

export async function GET() {
  try {
    const user = await appAuth.currentUser()
    if (!user) return fail('Masuk untuk membuka aktivitas akun.', 401)
    return Response.json({ account: accountView(user), ...await accountData(user) }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return fail('Aktivitas belum dapat dimuat.', 500)
  }
}

export async function POST(request: Request) {
  if (['cross-site', 'same-site'].includes(request.headers.get('sec-fetch-site') ?? '')) return fail('Permintaan tidak diizinkan.', 403)
  if (Number(request.headers.get('content-length')) > 5500000) return fail('Ukuran foto maksimal 5 MB.', 413)
  try {
    const input = await request.formData()
    const text = (name: string, max: number) => {
      const raw = input.get(name)
      const value = typeof raw === 'string' ? raw.trim() : ''
      if (value.length > max) throw new APIError(`${name} terlalu panjang.`, 400)
      return value
    }
    const action = text('action', 30)
    if (action === 'logout') {
      await appAuth.logout()
      return ok('Anda telah keluar.')
    }
    const payload = await getPayload({ config })
    if (action === 'signup' || action === 'login') {
      const email = text('email', 254).toLowerCase()
      const password = input.get('password')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 8 || password.length > 128) {
        return fail('Isi email yang valid dan kata sandi minimal 8 karakter.')
      }
      if (action === 'signup') {
        const name = text('name', 80)
        if (!name) return fail('Isi nama Anda.')
        try {
          await payload.create({ collection: 'users', overrideAccess: false, data: { email, password, name } })
        } catch {
          return fail('Akun tidak dapat dibuat. Coba email lain atau masuk jika sudah terdaftar.')
        }
      }
      try {
        await appAuth.login(email, password)
        return ok(action === 'signup' ? 'Akun berhasil dibuat.' : 'Berhasil masuk.')
      } catch {
        return fail('Email atau kata sandi tidak cocok.', 401)
      }
    }
    const user = await appAuth.currentUser()
    if (!user) return fail('Masuk terlebih dahulu untuk melanjutkan.', 401)
    const access = { user, overrideAccess: false }
    if (action === 'profile') {
      const name = text('name', 80)
      if (!name) return fail('Isi nama Anda.')
      await payload.update({ collection: 'users', ...access, id: user.id, data: { name, city: text('city', 80), bio: text('bio', 350) } })
      return ok('Profil disimpan.')
    }
    if (action === 'listing') {
      const title = text('title', 100)
      const city = text('city', 80)
      const description = text('description', 1500)
      const category = categories.find(([id]) => id === text('category', 40))?.[0]
      const condition = conditions.find(value => value === text('condition', 40))
      const price = Number(text('price', 10))
      const kind = text('kind', 25)
      const file = input.get('photo')
      if (!title || !city || !description || !category || !condition || !Number.isSafeInteger(price) || price < 1000 || price > 100000000 || (kind !== 'direct' && kind !== 'consignment')) return fail('Lengkapi data barang dan harga yang valid.')
      if (!(file instanceof File) || !file.size || file.size > 5_000_000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return fail('Unggah foto JPG, PNG, atau WebP maksimal 5 MB.')
      const data = Buffer.from(await file.arrayBuffer())
      const png = data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      const jpg = data[0] === 255 && data[1] === 216 && data[2] === 255
      const webp = data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP'
      if (file.type === 'image/png' ? !png : file.type === 'image/jpeg' ? !jpg : !webp) return fail('Isi file tidak sesuai format foto.')
      const extension = png ? 'png' : jpg ? 'jpg' : 'webp'
      const upload = await payload.create({ collection: 'media', ...access, data: { alt: title }, file: { data, name: `${crypto.randomUUID()}.${extension}`, mimetype: file.type, size: file.size } })
      await payload.create({ collection: 'listings', ...access, data: { title, city, description, category, condition, price, kind, photo: upload.id } })
      return ok(kind === 'consignment' ? 'Pengajuan titip jual dikirim.' : 'Barang berhasil ditayangkan.')
    }
    const listing = text('listing', 100)
    if (!listing) return fail('Listing tidak ditemukan.')
    if (action === 'message') {
      const body = text('body', 1500)
      const offer = Number(text('offer', 10))
      const recipient = text('recipient', 100)
      if (!body || (offer && (!Number.isSafeInteger(offer) || offer < 1000 || offer > 100000000))) return fail('Isi pesan dan nominal tawaran yang valid.')
      await payload.create({ collection: 'messages', ...access, data: { listing, body, ...(offer ? { offer } : {}), ...(recipient ? { recipient } : {}) } })
      return ok('Pesan terkirim.')
    }
    if (action === 'order') {
      const courier = couriers.find(value => value === text('courier', 30))
      const destination = text('destination', 400)
      if (!courier || destination.length < 10) return fail('Pilih kurir dan isi alamat pengiriman dengan lengkap.')
      await payload.create({ collection: 'orders', ...access, data: { listing, courier, destination } })
      return ok('Permintaan pesanan tercatat. Belum ada pembayaran.')
    }
    return fail('Tindakan tidak dikenal.')
  } catch (error) {
    if (error instanceof APIError && error.status < 500) return fail(error.message, error.status)
    return fail('Permintaan belum dapat diproses. Silakan coba lagi.', 500)
  }
}
