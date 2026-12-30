import { cookies } from 'next/headers'
import { createPayloadRequest, getPayload, JWTAuthentication, logoutOperation } from 'payload'
import config from '@payload-config'

const session = 'app-session'

export function createAppAuth(collection: 'users') {
  async function currentUser() {
    const token = (await cookies()).get(session)?.value
    if (!token) return null
    const payload = await getPayload({ config })
    const headers = new Headers({ Authorization: `JWT ${token}`, DisableAutologin: 'true' })
    // Some managed runtimes register only the CMS strategy globally. Keep its
    // auth chain untouched and use Payload's native verifier for app sessions.
    const { user } = payload.authStrategies.some(strategy => strategy.name === 'local-jwt')
      ? await payload.auth({ headers })
      : await JWTAuthentication({ headers, payload, strategyName: 'local-jwt' })
    return user?.collection === collection ? user : null
  }

  return {
    currentUser,
    async login(email: string, password: string) {
      const payload = await getPayload({ config })
      const result = await payload.login({ collection, overrideAccess: false, data: { email, password } })
      if (!result.token || !result.user) throw new Error('Email atau kata sandi tidak cocok.')
      const store = await cookies()
      store.set(session, result.token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 86400 })
    },
    async logout() {
      const store = await cookies()
      try {
        const user = await currentUser()
        if (user) {
          const payload = await getPayload({ config })
          const req = await createPayloadRequest({ payload, user })
          await logoutOperation({ req, collection: payload.collections[collection] })
        }
      } finally {
        store.delete(session)
      }
    },
  }
}

export const appAuth = createAppAuth('users')
