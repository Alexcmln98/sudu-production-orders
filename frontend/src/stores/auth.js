import { defineStore } from 'pinia'
import { request } from '../api/client'
import { useOrdersStore } from './orders'

const STORAGE_KEY = 'practice.auth'

// Read a saved login (so a page refresh doesn't log you out)
function readSaved() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => {
    const saved = readSaved()
    return {
      token: saved.token || null,
      user: saved.user || null,
      message: '',               // e.g. "Your session has expired"
    }
  },

  getters: {
    isLoggedIn: (state) => Boolean(state.token),
  },

  actions: {
    async login(username, password) {
      const { token, user } = await request('/api/auth/login', {
        method: 'POST',
        body: { username, password },
      })
      this.token = token
      this.user = user
      this.message = ''
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }))
    },

    logout(message = '') {
      this.token = null
      this.user = null
      this.message = message
      sessionStorage.removeItem(STORAGE_KEY)
      useOrdersStore().$reset()   // forget the previous user's orders
    },
  },
})