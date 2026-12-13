import { useAuthStore } from '../stores/auth'

// Every request to the backend goes through here.
// It adds the key card, sends JSON, and turns errors into readable messages.
export async function request(url, { method = 'GET', body } = {}) {
  const auth = useAuthStore()

  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth.token) headers.Authorization = `Bearer ${auth.token}`      // ← the key card

  let response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?')
  }

  const data = await response.json().catch(() => ({}))   // empty object if the reply isn't JSON

  if (!response.ok) {
    // Our key card stopped working (expired or invalid) → back to the login screen
    if (response.status === 401 && auth.token) {
      auth.logout('Your session has expired. Please sign in again.')
    }
    const err = new Error(data.error?.message || `Request failed (${response.status})`)
    err.status = response.status
    err.details = data.error?.details
    throw err
  }
  return data
}