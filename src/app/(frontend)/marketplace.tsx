'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { categories, conditions, couriers } from '@/lib/market-options'
import { rupiah, type Account, type Note, type Product, type Purchase } from '@/lib/market-view'
import Icon from './icons'

const wrap = 'mx-auto w-full max-w-[1312px] px-4 sm:px-7 lg:px-8'
const solid = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-lime px-4 text-sm font-extrabold text-ink transition-colors hover:bg-[#cce94d] disabled:opacity-60'
const outline = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-bold text-ink hover:bg-[#f4f6f2]'
const input = 'min-h-11 w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink'
const iconButton = 'grid size-11 shrink-0 place-items-center rounded-xl text-ink hover:bg-[#f1f3f2]'
const stateNames: Record<string, string> = { active: 'Tayang', submitted: 'Diajukan', inspection: 'Sedang diperiksa', rejected: 'Ditolak', sold: 'Terjual', archived: 'Diarsipkan', requested: 'Menunggu konfirmasi', confirmed: 'Dikonfirmasi', shipped: 'Dikirim', completed: 'Selesai', cancelled: 'Dibatalkan', pending: 'Menunggu pencatatan', recorded: 'Dicatat', not_ready: 'Belum tersedia' }
type Panel = 'login' | 'signup' | 'sell' | 'consign' | 'wishlist' | 'profile' | 'orders' | 'inbox' | 'product' | 'message' | 'checkout' | 'help'
type Activity = { mine: Product[]; notes: Note[]; purchases: Purchase[] }
const empty: Activity = { mine: [], notes: [], purchases: [] }

function Brand() {
  return <a href="/" className="inline-flex min-h-11 shrink-0 items-center gap-2.5" aria-label="PutarSport beranda">
    <span className="grid size-9 place-items-center rounded-[10px] bg-lime text-ink"><Icon name="logo" size={24} /></span>
    <span className="font-display text-[20px] leading-none font-extrabold tracking-[-0.065em] sm:text-[24px]">Putar<span className="text-[#5b711e]">Sport</span><span className="text-[#5b711e]">.</span></span>
  </a>
}

function ProductImage({ product, detailed = false }: { product: Product; detailed?: boolean }) {
  const [broken, setBroken] = useState(false)
  return <div className={`relative grid w-full place-items-center overflow-hidden bg-[#e8ebe5] text-muted ${detailed ? 'aspect-[16/9] rounded-xl' : 'aspect-[1.48]'}`}>
    {product.image && !broken
      ? <Image src={product.image} alt={product.alt || product.title} fill sizes={detailed ? '(max-width: 600px) 90vw, 500px' : '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw'} className="object-cover" onError={() => setBroken(true)} />
      : <span className="flex flex-col items-center gap-1 text-sm"><Icon name="image" /> Foto tidak tersedia</span>}
  </div>
}

function ProductCard({ product, chosen, onOpen, onSave }: { product: Product; chosen: boolean; onOpen: () => void; onSave: () => void }) {
  return <article className="relative min-w-0 overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-md">
    <button type="button" className="block w-full text-left focus-visible:outline-offset-[-3px]" onClick={onOpen}>
      <ProductImage product={product} />
      <div className="space-y-1.5 px-3 pt-3 pb-4 sm:px-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-muted"><span>{categories.find(c => c[0] === product.category)?.[1]}</span><span aria-hidden="true">·</span><span>{product.condition}</span></div>
        <h3 className="font-display text-base leading-snug font-extrabold sm:text-[18px]">{product.title}</h3>
        <p className="font-display text-lg font-extrabold tracking-tight sm:text-[21px]">{rupiah(product.price)}</p>
        <p className="flex items-center gap-1.5 text-sm text-muted"><Icon name="pin" size={15} /> {product.city}</p>
      </div>
    </button>
    {product.kind === 'consignment' && <span className="pointer-events-none absolute top-3 left-3 inline-flex max-w-[calc(100%-64px)] items-center gap-1 rounded-md bg-lime px-2 py-1 text-xs font-extrabold text-ink"><Icon name="shield" size={13} /> Titip Jual</span>}
    <button type="button" aria-label={`Simpan ${product.title}`} aria-pressed={chosen} onClick={onSave} className="absolute top-2 right-2 grid size-11 place-items-center rounded-full border border-white bg-white text-ink shadow-sm hover:bg-lime"><Icon name="heart" size={19} className={chosen ? 'fill-current' : ''} /></button>
  </article>
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])
  return <dialog ref={ref} onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }} aria-labelledby="panel-title" className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-24px)] max-w-xl overflow-y-auto rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/65">
    <div className="p-5 sm:p-7">
      <div className="mb-4 flex items-start justify-between gap-2"><h2 id="panel-title" className="pt-1 font-display text-[27px] leading-tight font-extrabold">{title}</h2><button aria-label="Tutup dialog" className={iconButton} onClick={onClose}><Icon name="close" /></button></div>
      {children}
    </div>
  </dialog>
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1.5 text-sm font-bold">{label}{children}</label>
}

function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-[#b9c2b5] bg-[#f7f9f5] p-5 text-sm leading-relaxed text-muted">{children}</div>
}

export default function Marketplace({ products, account }: { products: Product[]; account: Account | null }) {
  const router = useRouter()
  const [category, setCategory] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [condition, setCondition] = useState('')
  const [sort, setSort] = useState('')
  const [kind, setKind] = useState('')
  const [filters, setFilters] = useState(false)
  const [consignForm, setConsignForm] = useState(false)
  const [saved, setSaved] = useState<string[]>([])
  const [panel, setPanel] = useState<Panel | null>(null)
  const [afterLogin, setAfterLogin] = useState<Panel | null>(null)
  const [selected, setSelected] = useState<Product | null>(null)
  const [reply, setReply] = useState<Note | null>(null)
  const [activity, setActivity] = useState<Activity>(empty)
  const [activityError, setActivityError] = useState('')
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const matched = products.filter(product => (category === 'all' || product.category === category)
    && (!condition || product.condition === condition) && (!kind || product.kind === kind)
    && `${product.title} ${product.city} ${categories.find(c => c[0] === product.category)?.[1]} ${product.description}`.toLowerCase().includes(query.trim().toLowerCase()))
  if (sort) matched.sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price)
  const goToCatalog = () => document.getElementById('market')?.scrollIntoView()
  const browse = (value = 'all') => { setCategory(value); goToCatalog() }
  const toggleSave = (id: string) => { setSaved(prev => prev.includes(id) ? prev.filter(value => value !== id) : [...prev, id]) }
  function open(value: Panel, guarded = false) {
    setError('')
    if (guarded && !account) { setAfterLogin(value); setPanel('login') } else { setAfterLogin(null); setPanel(value) }
  }
  function openProduct(product: Product) { setSelected(product); open('product') }
  async function loadActivity() {
    setLoading(true)
    setActivityError('')
    try {
      const response = await fetch('/market-api', { cache: 'no-store' })
      if (!response.ok) throw new Error()
      setActivity(await response.json())
    } catch {
      setActivityError('Aktivitas tidak dapat dimuat. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    if (account && (panel === 'profile' || panel === 'orders' || panel === 'inbox')) void loadActivity()
  }, [account, panel])

  async function submit(event: FormEvent<HTMLFormElement>, action: string, next: Panel | null = null) {
    event.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    const data = new FormData(event.currentTarget)
    data.set('action', action)
    try {
      const response = await fetch('/market-api', { method: 'POST', body: data })
      const result = await response.json()
      if (!response.ok) { setError(result.error || 'Terjadi kesalahan.'); return }
      setNotice(result.message)
      setPanel(action === 'login' || action === 'signup' ? afterLogin : next)
      setAfterLogin(null)
      if (action === 'logout') { setActivity(empty); setReply(null) }
      router.refresh()
    } catch {
      setError('Koneksi gagal. Silakan coba lagi.')
    } finally { setBusy(false) }
  }

  const formButton = (label: string) => <button disabled={busy} type="submit" className={solid}>{busy ? 'Memproses…' : label}</button>
  const modalTitles: Record<Panel, string> = { login: 'Masuk ke PutarSport', signup: 'Buat akun baru', sell: 'Jual perlengkapanmu', consign: 'Ajukan titip jual', wishlist: 'Favorit', profile: 'Profil saya', orders: 'Pesanan & penjualan', inbox: 'Pesan', product: selected?.title ?? 'Detail barang', message: 'Kirim pesan', checkout: 'Checkout', help: 'Cara kerja PutarSport' }
  const groups = [...new Map(activity.notes.map(note => [`${note.listing}:${note.sender === account?.id ? note.recipient : note.sender}`, note])).keys()]

  return <div className="flex min-h-screen flex-col bg-[#f7f8f5] text-ink">
    <header className="border-b border-line bg-white">
      <div className={`${wrap} flex min-h-[76px] flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 lg:gap-x-7`}>
        <Brand />
        <form className="order-3 w-full lg:order-none lg:w-auto lg:flex-1" onSubmit={event => { event.preventDefault(); goToCatalog() }}>
          <div className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-[#f6f7f6] pl-3 focus-within:border-[#789320]">
            <Icon name="search" size={19} className="shrink-0 text-muted" />
            <input type="search" aria-label="Cari perlengkapan olahraga" value={query} onChange={event => setQuery(event.target.value)} placeholder="Cari sepatu lari, raket, sepeda..." className="min-w-0 flex-1 bg-transparent py-2.5 text-sm placeholder:text-muted focus-visible:outline-none" />
            <button className="min-h-11 rounded-r-xl px-3 text-sm font-bold text-ink hover:bg-[#edf1e8] sm:px-4" type="submit">Cari</button>
          </div>
        </form>
        <div className="flex items-center gap-0.5 sm:gap-2">
          <button aria-label="Favorit" className={`${iconButton} relative`} onClick={() => open('wishlist')}><Icon name="heart" size={21} />{saved.length > 0 && <span className="absolute top-1 right-1 rounded-full bg-lime px-1 text-xs font-extrabold">{saved.length}</span>}</button>
          <button aria-label="Pesan" className={`${iconButton} hidden sm:grid`} onClick={() => open('inbox', true)}><Icon name="message" size={21} /></button>
          <button aria-label="Pesanan" className={`${iconButton} hidden sm:grid`} onClick={() => open('orders', true)}><Icon name="bag" size={21} /></button>
          <span aria-hidden="true" className="mx-1 hidden h-6 border-l border-line sm:block" />
          <button aria-label={account ? 'Profil saya' : 'Masuk'} className={`${outline} px-2.5 sm:px-4`} onClick={() => open(account ? 'profile' : 'login')}><Icon name="user" size={18} /><span className="hidden sm:inline">{account ? account.name.split(' ')[0].slice(0, 15) : 'Masuk'}</span></button>
          <button className={`${solid} px-2.5 sm:px-4`} onClick={() => { setConsignForm(false); open('sell', true) }}><Icon name="plus" size={18} /><span>Jual<span className="hidden sm:inline"> Barang</span></span></button>
        </div>
      </div>
      <nav aria-label="Navigasi utama" className="border-t border-line">
        <div className={`${wrap} flex min-h-12 items-center justify-between gap-3`}>
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 sm:gap-x-7">
            <button onClick={() => browse()} className="inline-flex min-h-11 items-center gap-2 border-b-2 border-[#8faa2d] text-sm font-extrabold"><Icon name="grid" size={16} /> Marketplace</button>
            <a href="#kategori" className="hidden min-h-11 items-center text-sm font-bold text-muted hover:text-ink sm:inline-flex">Kategori</a>
            <button onClick={() => open('consign')} className="min-h-11 text-sm font-bold text-muted hover:text-ink">Titip Jual</button>
            <button onClick={() => open('help')} className="hidden min-h-11 text-sm font-bold text-muted hover:text-ink md:inline-block">Cara Kerja</button>
          </div>
          <span className="hidden items-center gap-1.5 text-sm font-semibold text-muted sm:flex"><Icon name="pin" size={16} /> Indonesia</span>
          <div className="flex sm:hidden"><button aria-label="Pesan" className={iconButton} onClick={() => open('inbox', true)}><Icon name="message" size={20} /></button><button aria-label="Pesanan" className={iconButton} onClick={() => open('orders', true)}><Icon name="bag" size={20} /></button></div>
        </div>
      </nav>
    </header>

    <main className={`${wrap} self-center space-y-8 pt-5 pb-12 sm:space-y-9 sm:pt-7`}>
      <section aria-labelledby="hero-title" className="relative isolate flex min-h-[355px] items-center overflow-hidden rounded-[22px] bg-[#0d1a29] text-white lg:min-h-[360px]">
        <Image src="/images/putar-hero.webp" alt="" fill sizes="(max-width: 1312px) 100vw, 1248px" className="-z-20 object-cover object-[65%_center] md:object-right" preload />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0c1725] from-5% via-[#0c1725]/85 via-42% to-[#0c1725]/15 sm:from-0% sm:via-[#0c1725]/45 sm:via-53% sm:to-transparent" />
        <div className="max-w-[620px] px-5 py-9 sm:px-10 lg:px-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-lime/50 bg-[#253126] px-3 py-1.5 text-xs font-extrabold tracking-[0.14em] text-lime"><Icon name="spark" size={13} /> MARKETPLACE OLAHRAGA PRELOVED</div>
          <h1 id="hero-title" className="font-display text-[clamp(2.5rem,5.1vw,4.65rem)] leading-[0.99] font-extrabold tracking-[-0.07em]">Gear lama,<br /><span className="text-lime">semangat baru.</span></h1>
          <p className="mt-4 max-w-[390px] text-sm leading-relaxed font-medium text-[#eef2f5] sm:text-base">Temukan perlengkapan olahraga preloved atau jual gear yang sudah jarang kamu pakai.</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button onClick={() => browse()} className={solid}>Jelajahi Produk <Icon name="arrow" size={17} /></button>
            <button onClick={() => open('consign')} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/60 bg-[#101d2a] px-4 text-sm font-bold text-white hover:bg-[#233548]"><Icon name="box" size={17} /> Titip Jual</button>
          </div>
        </div>
        <span aria-hidden="true" className="absolute right-6 bottom-6 hidden rounded-full border border-white/40 bg-[#142434] px-3 py-1.5 text-xs font-bold tracking-[0.14em] text-white md:inline">01 / PUTAR LAGI</span>
      </section>

      <section id="kategori" className="scroll-mt-5" aria-labelledby="category-title">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div><p className="mb-1 text-xs font-extrabold tracking-[0.16em] text-[#536819]">TEMUKAN GEAR-MU</p><h2 id="category-title" className="font-display text-2xl font-extrabold tracking-[-0.045em] sm:text-[31px]">Belanja per Kategori</h2></div>
          <button onClick={() => browse()} className="hidden min-h-11 shrink-0 items-center gap-2 text-sm font-extrabold text-[#526619] sm:inline-flex">Lihat semua <Icon name="arrow" size={16} /></button>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-8">
          {[['all', 'Semua', 'grid'], ...categories].map(([id, label, glyph], index) => <button key={id} aria-pressed={category === id} onClick={() => browse(id)} className={`flex min-h-[93px] min-w-0 flex-col items-center justify-center gap-2 rounded-xl border px-0.5 py-2 text-center text-sm font-bold transition-colors sm:px-2 ${category === id ? 'border-[#9cb340] bg-[#f0f6d9]' : 'border-line bg-white hover:border-[#9cb340]'}`}>
            <span className={`grid size-9 place-items-center rounded-xl ${index === 0 ? 'bg-[#e1efb8]' : ['bg-[#e4efe3]', 'bg-[#e6edf7]', 'bg-[#f5eddf]', 'bg-[#e7ecdd]', 'bg-[#f4e6e3]', 'bg-[#f2ecd8]', 'bg-[#e0eff3]'][index - 1]}`}><Icon name={glyph} size={21} /></span>
            <span className="leading-tight">{label}</span>
          </button>)}
        </div>
      </section>

      <section id="market" className="scroll-mt-5" aria-labelledby="market-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div><p className="mb-1 text-xs font-extrabold tracking-[0.16em] text-[#536819]">BURUAN SEBELUM HABIS</p><h2 id="market-title" className="font-display text-2xl font-extrabold tracking-[-0.045em] sm:text-[31px]">{category === 'all' ? 'Produk Terbaru' : categories.find(item => item[0] === category)?.[1]}</h2><p className="mt-1 text-sm font-medium text-muted">{query || condition || kind || category !== 'all' ? `${matched.length} produk ditemukan` : 'Pilihan gear preloved untuk aktivitas favoritmu.'}</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <button aria-expanded={filters} aria-controls="catalog-filters" className={outline} onClick={() => setFilters(value => !value)}><Icon name="sliders" size={17} /> Filter{(condition || kind) ? ' aktif' : ''}</button>
            <select aria-label="Urutkan produk" className={`${input.replace('w-full ', '')} font-bold`} value={sort} onChange={event => setSort(event.target.value)}><option value="">Terbaru</option><option value="low">Harga terendah</option><option value="high">Harga tertinggi</option></select>
          </div>
        </div>
        {filters && <div id="catalog-filters" className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-line bg-white p-4">
          <Field label="Kondisi"><select className={input} value={condition} onChange={event => setCondition(event.target.value)}><option value="">Semua kondisi</option>{conditions.map(value => <option key={value}>{value}</option>)}</select></Field>
          <Field label="Jenis penjualan"><select className={input} value={kind} onChange={event => setKind(event.target.value)}><option value="">Semua jenis</option><option value="direct">Jual langsung</option><option value="consignment">Titip jual</option></select></Field>
          <button className={outline} onClick={() => { setQuery(''); setCondition(''); setKind(''); setSort(''); setCategory('all') }}>Reset</button>
        </div>}
        {matched.length ? <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{matched.map(product => <ProductCard key={product.id} product={product} chosen={saved.includes(product.id)} onSave={() => toggleSave(product.id)} onOpen={() => openProduct(product)} />)}</div>
          : <Empty>Tidak ada produk yang cocok. Coba kata kunci atau kategori lain, atau <button className="min-h-11 font-bold underline" onClick={() => open('sell', true)}>jual barangmu</button>.</Empty>}
      </section>

      <section aria-labelledby="consign-title" className="flex flex-wrap items-center justify-between gap-5 rounded-[22px] border border-[#dce5c7] bg-[#eef3e4] px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex items-center gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-lime"><Icon name="box" size={25} /></span><div><h2 id="consign-title" className="font-display text-xl font-extrabold sm:text-2xl">Gear nganggur? Titip jual saja.</h2><p className="mt-1 text-sm text-muted">Tim PutarSport bantu periksa barang sebelum ditayangkan.</p></div></div>
        <button className={solid} onClick={() => open('consign')}>Pelajari Titip Jual <Icon name="arrow" size={17} /></button>
      </section>
    </main>

    <footer className="border-t border-line bg-white"><div className={`${wrap} flex flex-wrap items-center justify-between gap-3 py-5`}><Brand /><p className="text-sm text-muted">Perlengkapan olahraga, kesempatan kedua.</p><a className="inline-flex min-h-11 items-center text-sm font-bold text-muted hover:text-ink" href="/admin">Panel admin</a></div></footer>
    {notice && <div role="status" className="fixed right-3 bottom-3 z-20 flex max-w-[calc(100%-24px)] items-center gap-2 rounded-xl bg-ink py-1 pr-1 pl-4 text-sm font-bold text-white shadow"><span>{notice}</span><button className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-white/15" aria-label="Tutup pemberitahuan" onClick={() => setNotice('')}><Icon name="close" size={17} /></button></div>}
    {panel && <Modal title={modalTitles[panel]} onClose={() => { setPanel(null); setError('') }}>
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
      {(panel === 'login' || panel === 'signup') && <form key={panel} className="grid gap-4" onSubmit={event => submit(event, panel)}>
        {panel === 'signup' && <Field label="Nama"><input className={input} name="name" autoComplete="name" required maxLength={80} /></Field>}
        <Field label="Email"><input className={input} name="email" type="email" autoComplete="email" required maxLength={254} /></Field>
        <Field label="Kata sandi"><input className={input} name="password" type="password" minLength={8} maxLength={128} autoComplete={panel === 'signup' ? 'new-password' : 'current-password'} required /></Field>
        {formButton(panel === 'signup' ? 'Daftar' : 'Masuk')}
        <button type="button" className={outline} onClick={() => { setError(''); setPanel(panel === 'login' ? 'signup' : 'login') }}>{panel === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}</button>
      </form>}
      {panel === 'help' && <div className="space-y-3 text-sm leading-relaxed text-muted">
        <p><strong className="text-ink">Beli:</strong> Cari produk, periksa kondisinya, dan hubungi penjual untuk bertanya atau menawar.</p>
        <p><strong className="text-ink">Jual:</strong> Unggah foto, tulis deskripsi jujur, dan tentukan harga.</p>
        <p><strong className="text-ink">Titip jual:</strong> Ajukan barang untuk pengecekan sebelum ditayangkan.</p>
        <p>Pembayaran, tarif kurir, dan pencairan otomatis belum terhubung. Checkout mencatat permintaan pesanan saja.</p>
      </div>}
      {panel === 'consign' && <div className="grid gap-4 text-sm leading-relaxed text-muted">
        <p>Unggah foto dan isi detail gear yang mau kamu titipkan. Tim kami akan memeriksa kondisi sebelum menyetujui penayangan.</p>
        <ol className="list-decimal space-y-2 pl-5"><li>Ajukan barang dan harga yang diinginkan.</li><li>Pantau status pengecekan dari profil.</li><li>Barang yang disetujui tampil di marketplace.</li></ol>
        <button className={solid} onClick={() => { setConsignForm(true); open('sell', true) }}>Ajukan Titip Jual</button>
      </div>}
      {panel === 'sell' && <form className="grid gap-4" onSubmit={event => submit(event, 'listing', 'profile')}>
        <Field label="Jenis penjualan"><select name="kind" defaultValue={consignForm ? 'consignment' : 'direct'} className={input}><option value="direct">Jual langsung</option><option value="consignment">Titip jual</option></select></Field>
        <Field label="Nama barang"><input name="title" className={input} required maxLength={100} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kategori"><select name="category" className={input}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
          <Field label="Kondisi"><select name="condition" className={input}>{conditions.map(value => <option key={value}>{value}</option>)}</select></Field>
          <Field label="Harga (Rp)"><input name="price" className={input} type="number" min={1000} max={100000000} required /></Field>
          <Field label="Kota"><input name="city" className={input} required maxLength={80} defaultValue={account?.city ?? ''} /></Field>
        </div>
        <Field label="Deskripsi"><textarea name="description" className={input} rows={3} required maxLength={1500} /></Field>
        <Field label="Foto produk · Maks. 5 MB"><input name="photo" className={input} type="file" accept="image/jpeg,image/png,image/webp" required /></Field>
        {formButton('Kirim Listing')}
      </form>}
      {panel === 'wishlist' && <div className="space-y-3">
        <p className="text-sm text-muted">Favorit disimpan untuk sesi halaman ini.</p>
        {products.filter(product => saved.includes(product.id)).map(product => <div key={product.id} className="flex items-center justify-between gap-2 rounded-xl border border-line p-2"><button onClick={() => openProduct(product)} className="min-h-11 flex-1 px-2 text-left text-sm font-bold">{product.title} · {rupiah(product.price)}</button><button aria-label={`Hapus ${product.title} dari favorit`} className={iconButton} onClick={() => toggleSave(product.id)}><Icon name="close" size={18} /></button></div>)}
        {!saved.length && <Empty>Belum ada barang favorit. Tekan ikon hati pada produk yang kamu suka.</Empty>}
      </div>}
      {panel === 'product' && selected && <div className="grid gap-4">
        <ProductImage key={selected.id} product={selected} detailed />
        <div><p className="text-sm font-bold text-muted">{selected.condition} · {selected.city}</p><p className="font-display text-[28px] font-extrabold">{rupiah(selected.price)}</p></div>
        <p className="text-sm leading-relaxed text-muted">{selected.description}</p>
        <div className="flex items-center gap-3 rounded-xl border border-line p-3 text-sm"><span className="grid size-10 place-items-center rounded-full bg-[#eff4df]"><Icon name="user" size={19} /></span><div><p className="font-extrabold">{selected.sellerName || 'Penjual PutarSport'}</p><p className="text-muted">{selected.city} · {selected.kind === 'consignment' ? 'Titip jual' : 'Jual langsung'}</p></div></div>
        {selected.example || !selected.seller ? <Empty>Ini listing contoh dan tidak dapat dipesan.</Empty> : selected.seller === account?.id ? <Empty>Ini listing milikmu.</Empty> : <div className="grid grid-cols-2 gap-2"><button className={outline} onClick={() => { setReply(null); open('message', true) }}><Icon name="message" size={18} /> Chat / Tawar</button><button className={solid} onClick={() => open('checkout', true)}>Checkout <Icon name="arrow" size={16} /></button></div>}
      </div>}
      {panel === 'message' && (selected || reply) && <form className="grid gap-4" onSubmit={event => submit(event, 'message', 'inbox')}>
        <p className="text-sm font-bold">{reply?.title ?? selected?.title}</p>
        <input type="hidden" name="listing" value={reply?.listing ?? selected?.id} />
        {reply && <input type="hidden" name="recipient" value={reply.sender === account?.id ? reply.recipient : reply.sender} />}
        <Field label="Pesan"><textarea className={input} name="body" required rows={4} maxLength={1500} /></Field>
        <Field label="Tawaran (Rp, opsional)"><input className={input} name="offer" type="number" min={1000} max={100000000} /></Field>
        {formButton('Kirim Pesan')}
      </form>}
      {panel === 'checkout' && selected && <form className="grid gap-4" onSubmit={event => submit(event, 'order', 'orders')}>
        <p className="text-sm font-bold">{selected.title} · {rupiah(selected.price)}</p>
        <input type="hidden" name="listing" value={selected.id} />
        <Field label="Alamat lengkap"><textarea className={input} name="destination" rows={3} minLength={10} maxLength={400} required /></Field>
        <Field label="Preferensi kurir"><select name="courier" className={input}>{couriers.map(value => <option key={value}>{value}</option>)}</select></Field>
        <Empty>Ongkir belum dihitung. Mengirim permintaan tidak akan menagih pembayaran atau memesan kurir.</Empty>
        {formButton('Kirim Permintaan Pesanan')}
      </form>}
      {(panel === 'profile' || panel === 'orders' || panel === 'inbox') && <div className="space-y-4">
        {loading && <p role="status" className="text-sm text-muted">Memuat aktivitas…</p>}
        {activityError && <Empty>{activityError} <button className={outline} onClick={() => void loadActivity()}>Coba lagi</button></Empty>}
        {panel === 'profile' && account && <>
          <form className="grid gap-3" key={account.name + account.city + account.bio} onSubmit={event => submit(event, 'profile', 'profile')}>
            <p className="text-sm text-muted">{account.email}</p>
            <Field label="Nama"><input className={input} name="name" defaultValue={account.name} required maxLength={80} /></Field>
            <Field label="Kota"><input className={input} name="city" defaultValue={account.city ?? ''} maxLength={80} /></Field>
            <Field label="Bio"><textarea className={input} name="bio" defaultValue={account.bio ?? ''} maxLength={350} /></Field>
            {formButton('Simpan Profil')}
          </form>
          <h3 className="font-extrabold">Listing & pengajuan saya</h3>
          {activity.mine.length ? activity.mine.map(item => <button key={item.id} onClick={() => openProduct(item)} className={`${outline} w-full justify-between`}><span>{item.title}</span><span>{stateNames[item.status ?? 'active']}</span></button>) : !loading && <Empty>Belum ada listing atau pengajuan.</Empty>}
          <form onSubmit={event => submit(event, 'logout')}><button disabled={busy} className={outline} type="submit">Keluar</button></form>
        </>}
        {panel === 'orders' && (activity.purchases.length ? activity.purchases.map(order => <div key={order.id} className="space-y-1 rounded-xl border border-line p-4 text-sm">
          <p className="font-extrabold">{order.productTitle}</p><p>{order.selling ? 'Penjualan' : 'Pembelian'} · {stateNames[order.status ?? 'requested']} · {rupiah(order.amount ?? 0)}</p>
          <p className="text-muted">{order.courier}{order.tracking ? ` · Resi ${order.tracking}` : ' · Belum ada resi'}</p>
          {order.selling && <p className="text-muted">Pencairan manual: {stateNames[order.payout ?? 'not_ready']}</p>}
        </div>) : !loading && <Empty>Belum ada pesanan atau penjualan.</Empty>)}
        {panel === 'inbox' && (groups.length ? groups.map(group => {
          const conversation = activity.notes.filter(note => `${note.listing}:${note.sender === account?.id ? note.recipient : note.sender}` === group)
          return <section key={group} className="space-y-2 rounded-xl border border-line p-4">
            <h3 className="text-sm font-extrabold">{conversation[0].title}</h3>
            {[...conversation].reverse().map(note => <p key={note.id} className={`rounded-lg p-2 text-sm ${note.sender === account?.id ? 'bg-[#edf5d0]' : 'bg-[#eef0f2]'}`}><strong>{note.sender === account?.id ? 'Kamu' : 'Lawan bicara'}:</strong> {note.body} {note.offer ? ` · Tawaran ${rupiah(note.offer)}` : ''}</p>)}
            <button className={outline} onClick={() => { setReply(conversation[0]); open('message', true) }}>Balas</button>
          </section>
        }) : !loading && <Empty>Belum ada pesan. Mulai percakapan dari halaman detail produk.</Empty>)}
      </div>}
    </Modal>}
  </div>
}
