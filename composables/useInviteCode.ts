const INVITE_COOKIE_NAME = 'ob_invite_code'
const INVITE_COOKIE_MAX_AGE = 30 * 24 * 60 * 60

function normalizeInviteCode(value: unknown): string {
  if (typeof value !== 'string') return ''
  const code = value.trim()
  // XBoard invite codes are passed as URL-safe alphanumeric tokens.
  return /^[A-Za-z0-9_-]{1,128}$/.test(code) ? code : ''
}

export function useInviteCode() {
  const route = useRoute()
  const inviteCode = useCookie<string | null>(INVITE_COOKIE_NAME, {
    maxAge: INVITE_COOKIE_MAX_AGE,
    path: '/',
    sameSite: 'lax',
    secure: import.meta.env.PROD,
    default: () => null
  })

  // A new valid referral link replaces the previously remembered invite code.
  // When no code is present, keep the existing code until its 30-day expiry.
  watch(
    () => route.query.code,
    (value) => {
      const incomingCode = normalizeInviteCode(value)
      if (incomingCode) inviteCode.value = incomingCode
    },
    { immediate: true }
  )

  function buildRegisterUrl(registerUrl: string | undefined | null): string {
    if (!registerUrl) return ''
    try {
      const target = new URL(registerUrl)
      if (!['https:', 'http:'].includes(target.protocol)) return ''

      const hashRoute = target.hash.replace(/^#/, '') || '/register'
      const queryIndex = hashRoute.indexOf('?')
      const routePath = queryIndex >= 0 ? hashRoute.slice(0, queryIndex) : hashRoute
      const queryString = queryIndex >= 0 ? hashRoute.slice(queryIndex + 1) : ''
      const params = new URLSearchParams(queryString)
      if (inviteCode.value) params.set('code', inviteCode.value)
      else params.delete('code')

      const finalQuery = params.toString()
      target.hash = `${routePath || '/register'}${finalQuery ? `?${finalQuery}` : ''}`
      return target.toString()
    } catch {
      return ''
    }
  }

  return { inviteCode, buildRegisterUrl }
}
