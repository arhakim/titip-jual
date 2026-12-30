import type { Listing, User, Message, Order } from '@/payload-types'

export type Product = Pick<Listing, 'id' | 'title' | 'category' | 'condition' | 'price' | 'city' | 'description' | 'kind' | 'status'> & {
  image?: string | null
  alt?: string | null
  seller?: string | null
  sellerName?: string | null
  example?: boolean | null
}
export type Account = Pick<User, 'id' | 'name' | 'city' | 'bio' | 'email'>
export type Note = Pick<Message, 'id' | 'body' | 'offer'> & { listing: string; title: string; sender: string; recipient: string }
export type Purchase = Pick<Order, 'id' | 'productTitle' | 'amount' | 'status' | 'tracking' | 'courier' | 'payout'> & { selling: boolean }

export const rupiah = (amount: number) => `Rp${new Intl.NumberFormat('id-ID').format(amount)}`
