<script setup>
import { useOrdersStore } from '../stores/orders'

const store = useOrdersStore()   // the SAME store App.vue uses
</script>

<template>
  <section class="summary" aria-label="Order totals by status">
    <div class="tile">
      <span class="count">{{ store.totalOrders }}</span>
      <span class="label">All orders</span>
    </div>
    <div v-for="(count, status) in store.countByStatus" :key="status" class="tile">
      <span class="count">{{ count }}</span>
      <span class="label">{{ status }}</span>
    </div>
  </section>
</template>

<style scoped>
.summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 0.75rem; margin-bottom: 1.5rem; }
.tile { border: 1px solid #ccc; border-radius: 8px; padding: 0.75rem 1rem; display: flex; flex-direction: column; }
.count { font-size: 1.6rem; font-weight: bold; }
.label { color: #666; font-size: 0.9rem; }
</style>