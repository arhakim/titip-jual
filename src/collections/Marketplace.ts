import { APIError, type Access, type CollectionConfig, type FieldAccess, type Where } from 'payload'
import { categories, conditions, couriers } from '../lib/market-options'

const isStaff = (user: { collection?: string } | null | undefined) => user?.collection === 'admins'
const staff: Access = ({ req }) => isStaff(req.user)
const staffField: FieldAccess = ({ req }) => isStaff(req.user)
const member: Access = ({ req }) => req.user?.collection === 'users' || isStaff(req.user)
const owned = (...fields: string[]): Access => ({ req }) => {
  if (isStaff(req.user)) return true
  if (req.user?.collection !== 'users') return false
  const filters = fields.map(field => ({ [field]: { equals: req.user!.id } }))
  return filters.length === 1 ? filters[0] : { or: filters }
}
const validState = (next: unknown, previous: string, transitions: Record<string, string[]>) => {
  if (next !== undefined && next !== previous && !transitions[previous]?.includes(String(next))) {
    throw new APIError('Perubahan status tidak valid.', 400)
  }
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: { tokenExpiration: 86400 },
  admin: { group: 'Marketplace', useAsTitle: 'name', defaultColumns: ['name', 'city', 'createdAt'] },
  access: { admin: ({ req }) => isStaff(req.user), create: ({ req }) => !req.user || isStaff(req.user), read: owned('id'), update: owned('id'), delete: staff },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 80 },
    { name: 'city', type: 'text', maxLength: 80 },
    { name: 'bio', type: 'textarea', maxLength: 350 },
  ],
}

export const Listings: CollectionConfig = {
  slug: 'listings',
  admin: { group: 'Marketplace', useAsTitle: 'title', defaultColumns: ['title', 'kind', 'status', 'price', 'seller'] },
  access: {
    create: member,
    read: ({ req }): boolean | Where => {
      if (isStaff(req.user)) return true
      const active: Where = { status: { equals: 'active' } }
      return req.user?.collection === 'users' ? { or: [active, { seller: { equals: req.user.id } }] } : active
    },
    update: staff, delete: staff,
  },
  hooks: {
    beforeChange: [({ data, req, operation, originalDoc }) => {
      if (operation === 'create' && req.user?.collection === 'users') {
        data.seller = req.user.id
        data.sellerName = req.user.name
        data.status = data.kind === 'consignment' ? 'submitted' : 'active'
        data.example = false
      }
      if (operation === 'update') {
        validState(data.status, originalDoc.status, { submitted: ['inspection', 'rejected'], inspection: ['active', 'rejected'], active: ['sold', 'archived'], rejected: ['inspection'], archived: ['active'], sold: [] })
        if (originalDoc.kind === 'consignment' && data.status === 'active' && originalDoc.status !== 'active' && !String(data.inspection ?? originalDoc.inspection ?? '').trim()) {
          throw new APIError('Isi catatan pengecekan sebelum menyetujui barang.', 400)
        }
      }
      return data
    }],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 100 },
    { name: 'category', type: 'select', options: categories.map(([value, label]) => ({ value, label })), required: true, index: true },
    { name: 'condition', type: 'select', options: [...conditions], required: true },
    { name: 'price', type: 'number', required: true, min: 1000, max: 100000000, validate: (value: unknown) => Number.isSafeInteger(value) && Number(value) >= 1000 && Number(value) <= 100000000 || 'Masukkan harga dalam rupiah bulat (Rp1.000–Rp100.000.000).' },
    { name: 'city', type: 'text', required: true, maxLength: 80 },
    { name: 'description', type: 'textarea', required: true, maxLength: 1500 },
    { name: 'photo', type: 'upload', relationTo: 'media', required: true },
    { name: 'kind', type: 'select', options: ['direct', 'consignment'], defaultValue: 'direct', required: true, access: { update: staffField } },
    { name: 'status', type: 'select', options: ['submitted', 'inspection', 'active', 'rejected', 'sold', 'archived'], defaultValue: 'active', index: true, access: { create: staffField, update: staffField } },
    { name: 'seller', type: 'relationship', relationTo: 'users', index: true, access: { create: staffField, update: staffField } },
    { name: 'sellerName', type: 'text', access: { create: staffField, update: staffField } },
    { name: 'inspection', type: 'textarea', access: { read: staffField, create: staffField, update: staffField } },
    { name: 'example', type: 'checkbox', defaultValue: false, access: { create: staffField, update: staffField } },
  ],
}

export const Messages: CollectionConfig = {
  slug: 'messages',
  admin: { group: 'Marketplace', hidden: true },
  access: { create: member, read: owned('sender', 'recipient'), update: () => false, delete: () => false },
  hooks: {
    beforeChange: [async ({ data, req }) => {
      if (req.user?.collection !== 'users') throw new APIError('Masuk untuk mengirim pesan.', 403)
      const listing = await req.payload.findByID({ collection: 'listings', id: data.listing, depth: 0, user: req.user, overrideAccess: false, req })
      if (!listing.seller || listing.example || listing.status !== 'active') throw new APIError('Listing tidak tersedia.', 400)
      data.sender = req.user.id
      if (listing.seller === req.user.id) {
        const existing = await req.payload.find({ collection: 'messages', where: { and: [{ listing: { equals: listing.id } }, { sender: { equals: data.recipient } }, { recipient: { equals: req.user.id } }] }, limit: 1, depth: 0, user: req.user, overrideAccess: false, req })
        if (!existing.totalDocs) throw new APIError('Percakapan tidak ditemukan.', 400)
      } else {
        data.recipient = listing.seller
      }
      return data
    }],
  },
  fields: [
    { name: 'listing', type: 'relationship', relationTo: 'listings', required: true, index: true },
    { name: 'sender', type: 'relationship', relationTo: 'users', index: true, access: { create: staffField } },
    { name: 'recipient', type: 'relationship', relationTo: 'users', index: true },
    { name: 'body', type: 'textarea', required: true, maxLength: 1500 },
    { name: 'offer', type: 'number', min: 1000, max: 100000000 },
  ],
}

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: { group: 'Marketplace', useAsTitle: 'productTitle', defaultColumns: ['productTitle', 'amount', 'status', 'courier', 'payout'] },
  access: { create: member, read: owned('buyer', 'seller'), update: staff, delete: staff },
  hooks: {
    beforeChange: [async ({ data, req, operation, originalDoc }) => {
      if (operation === 'create') {
        if (req.user?.collection !== 'users') throw new APIError('Pesanan dibuat dari akun pembeli.', 403)
        const listing = await req.payload.findByID({ collection: 'listings', id: data.listing, depth: 0, user: req.user, overrideAccess: false, req })
        if (listing.example || !listing.seller || listing.seller === req.user.id || listing.status !== 'active') {
          throw new APIError('Barang tidak tersedia untuk dipesan.', 400)
        }
        Object.assign(data, { buyer: req.user.id, seller: listing.seller, productTitle: listing.title, amount: listing.price, status: 'requested', payout: 'not_ready' })
      } else {
        validState(data.status, originalDoc.status, { requested: ['confirmed', 'cancelled'], confirmed: ['shipped', 'cancelled'], shipped: ['completed'], completed: [], cancelled: [] })
        if (data.status === 'shipped' && !String(data.tracking ?? originalDoc.tracking ?? '').trim()) throw new APIError('Isi nomor resi terlebih dahulu.', 400)
        if (data.payout && data.payout !== originalDoc.payout) {
          if ((data.status ?? originalDoc.status) !== 'completed') throw new APIError('Pesanan belum selesai.', 400)
          validState(data.payout, originalDoc.payout, { not_ready: ['pending'], pending: ['recorded'], recorded: [] })
        }
      }
      return data
    }],
  },
  fields: [
    { name: 'listing', type: 'relationship', relationTo: 'listings', required: true, access: { update: () => false } },
    { name: 'buyer', type: 'relationship', relationTo: 'users', index: true, access: { create: staffField, update: () => false } },
    { name: 'seller', type: 'relationship', relationTo: 'users', index: true, access: { create: staffField, update: () => false } },
    { name: 'productTitle', type: 'text', access: { create: staffField, update: () => false } },
    { name: 'amount', type: 'number', access: { create: staffField, update: () => false } },
    { name: 'courier', type: 'select', required: true, options: [...couriers] },
    { name: 'destination', type: 'textarea', required: true, maxLength: 400 },
    { name: 'status', type: 'select', options: ['requested', 'confirmed', 'shipped', 'completed', 'cancelled'], defaultValue: 'requested', access: { create: staffField, update: staffField } },
    { name: 'tracking', type: 'text', maxLength: 80, access: { create: staffField, update: staffField } },
    { name: 'payout', type: 'select', options: ['not_ready', 'pending', 'recorded'], defaultValue: 'not_ready', access: { create: staffField, update: staffField }, admin: { description: 'Pencatatan manual; tidak mentransfer dana.' } },
  ],
}
