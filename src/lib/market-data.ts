import { getPayload } from 'payload'
import config from '@payload-config'
import type { Listing, User } from '@/payload-types'
import type { Account, Product, Note, Purchase } from './market-view'

export function accountView(user: User | null): Account | null {
  return user && { id: user.id, name: user.name, email: user.email, city: user.city, bio: user.bio }
}

function listingView(item: Listing): Product {
  const photo = typeof item.photo === 'object' ? item.photo : null
  return {
    id: item.id, title: item.title, category: item.category, condition: item.condition, price: item.price,
    city: item.city, description: item.description, kind: item.kind, status: item.status, example: item.example,
    seller: typeof item.seller === 'object' ? item.seller?.id : item.seller, sellerName: item.sellerName,
    image: photo?.url, alt: photo?.alt,
  }
}

export async function catalog() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'listings', depth: 1, limit: 100, sort: ['-createdAt', 'id'], overrideAccess: false })
  return docs.map(listingView)
}

export async function accountData(user: User) {
  const payload = await getPayload({ config })
  const access = { user, overrideAccess: false, limit: 100 }
  const [mine, messages, orders] = await Promise.all([
    payload.find({ collection: 'listings', ...access, where: { seller: { equals: user.id } }, depth: 1, sort: '-createdAt' }),
    payload.find({ collection: 'messages', ...access, depth: 1, sort: '-createdAt' }),
    payload.find({ collection: 'orders', ...access, depth: 0, sort: '-createdAt' }),
  ])
  const notes: Note[] = messages.docs.map(m => ({
    id: m.id, body: m.body, offer: m.offer,
    listing: typeof m.listing === 'object' ? m.listing.id : m.listing,
    title: typeof m.listing === 'object' ? m.listing.title : 'Listing',
    sender: typeof m.sender === 'object' ? m.sender?.id ?? '' : m.sender ?? '',
    recipient: typeof m.recipient === 'object' ? m.recipient?.id ?? '' : m.recipient ?? '',
  }))
  const purchases: Purchase[] = orders.docs.map(o => ({
    id: o.id, productTitle: o.productTitle, amount: o.amount, status: o.status, tracking: o.tracking,
    courier: o.courier, payout: o.payout, selling: o.seller === user.id,
  }))
  return { mine: mine.docs.map(listingView), notes, purchases }
}
