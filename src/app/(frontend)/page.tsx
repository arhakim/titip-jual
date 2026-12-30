import Marketplace from './marketplace'
import { appAuth } from '@/lib/app-auth'
import { accountView, catalog } from '@/lib/market-data'

export default async function HomePage() {
  const [products, user] = await Promise.all([catalog(), appAuth.currentUser()])
  return <Marketplace products={products} account={accountView(user)} />
}
