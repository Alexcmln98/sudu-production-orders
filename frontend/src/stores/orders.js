import { defineStore } from 'pinia'
import { request } from '../api/client'

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: [],
    loading: false,
    error: '',
    updatingId: null,
  }),

  getters: {
    countByStatus: (state) => {
      const counts = { 'Pending': 0, 'In Progress': 0, 'On Hold': 0, 'Completed': 0 }
      for (const order of state.orders) counts[order.status] += 1
      return counts
    },
    totalOrders: (state) => state.orders.length,
  },

  actions: {
    async loadOrders() {
      this.loading = true
      this.error = ''
      try {
        this.orders = (await request('/api/orders')).data
      } catch (err) {
        this.error = `Could not load orders: ${err.message}`
      } finally {
        this.loading = false
      }
    },

    async createOrder(order) {
      const { data } = await request('/api/orders', { method: 'POST', body: order })
      await this.loadOrders()
      return data
    },

    async changeStatus(id, status) {
      this.updatingId = id
      try {
        const { data } = await request(`/api/orders/${id}`, { method: 'PATCH', body: { status } })
        const index = this.orders.findIndex((o) => o.id === id)
        this.orders[index] = data
        return data
      } catch (err) {
        await this.loadOrders()
        throw err
      } finally {
        this.updatingId = null
      }
    },
  },
})