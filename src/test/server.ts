import { setupServer } from 'msw/node'

export const API = 'http://api.test'

export const server = setupServer()

export const tokens = (suffix: string) => ({
  accessToken: `access-${suffix}`,
  accessTokenExpiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
  refreshToken: `refresh-${suffix}`,
  refreshTokenExpiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
  tokenType: 'Bearer',
})
