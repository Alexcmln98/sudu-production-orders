<script setup>
import { STATUS_ACTIONS, formatId } from '../utils/orders'

// PROPS: what the parent gives us (inputs)
defineProps({
  orders:     { type: Array,   required: true },
  loading:    { type: Boolean, default: false },
  updatingId: { type: Number,  default: null },
})

// EVENTS: what we can announce to the parent (outputs)
const emit = defineEmits(['change-status'])
</script>

<template>
  <table>
    <thead>
      <tr>
        <th>Order ID</th><th>Product</th><th>Quantity</th><th>Status</th><th>Due date</th><th>Actions</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="!loading && orders.length === 0">
        <td colspan="6" class="empty">No orders yet.</td>
      </tr>
      <tr v-for="order in orders" :key="order.id">
        <td data-label="Order ID" class="nowrap">{{ formatId(order.id) }}</td>
        <td data-label="Product">{{ order.productName }}</td>
        <td data-label="Quantity" class="num">{{ order.quantity.toLocaleString() }}</td>
        <td data-label="Status">{{ order.status }}</td>
        <td data-label="Due date" class="nowrap">{{ order.dueDate }}</td>
        <td data-label="Actions">
          <div class="actions">
            <button
              v-for="action in STATUS_ACTIONS[order.status]"
              :key="action.to"
              type="button"
              :disabled="updatingId === order.id"
              :aria-label="`${action.label} order ${formatId(order.id)}`"
              @click="emit('change-status', order, action.to)"
            >
              {{ action.label }}
            </button>
            <span v-if="STATUS_ACTIONS[order.status].length === 0">—</span>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
th, td { padding: 0.6rem; border-bottom: 1px solid #ccc; text-align: left; }
.num { text-align: right; }
.nowrap { white-space: nowrap; }
.actions { display: flex; gap: 0.4rem; flex-wrap: wrap; }
.empty { text-align: center; color: #666; }

/* ---------- Small screens: each row becomes a card ---------- */
@media (max-width: 640px) {
  thead { display: none; }
  table, tbody, tr, td { display: block; }
  tr  { border: 1px solid #ccc; border-radius: 8px; margin-bottom: 0.75rem; padding: 0.4rem 0; }
  td  { border: none; display: flex; justify-content: space-between; align-items: center;
        gap: 1rem; padding: 0.35rem 0.8rem; text-align: right; }
  td::before { content: attr(data-label); font-weight: bold; color: #666; text-align: left; }
  td.empty::before { content: none; }
}
</style>