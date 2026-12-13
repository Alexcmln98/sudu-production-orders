<script setup>
import { reactive, ref, watch } from 'vue'
import { useOrdersStore } from './stores/orders'
import { useAuthStore } from './stores/auth'
import { formatId } from './utils/orders'
import LoginForm from './components/LoginForm.vue'
import OrderSummary from './components/OrderSummary.vue'
import OrderTable from './components/OrderTable.vue'

const store = useOrdersStore()
const auth = useAuthStore()

// Load the orders whenever someone becomes logged in (and on page load if already logged in)
watch(
  () => auth.isLoggedIn,
  (loggedIn) => { if (loggedIn) store.loadOrders() },
  { immediate: true },
)

// ---------- Form ----------
const form = reactive({ productName: '', quantity: '', dueDate: '' })
const formErrors = ref({})
const saving = ref(false)
const successMessage = ref('')
const today = new Date().toISOString().slice(0, 10)

async function submitForm() {
  successMessage.value = ''
  const errors = {}
  if (!form.productName.trim()) errors.productName = 'Product name is required'
  const qty = Number(form.quantity)
  if (!Number.isInteger(qty) || qty <= 0) errors.quantity = 'Enter a whole number greater than 0'
  if (!form.dueDate) errors.dueDate = 'Choose a due date'
  formErrors.value = errors
  if (Object.keys(errors).length > 0) return

  saving.value = true
  try {
    const created = await store.createOrder({
      productName: form.productName.trim(),
      quantity: qty,
      dueDate: form.dueDate,
    })
    successMessage.value = `${formatId(created.id)} created for ${created.productName}`
    form.productName = ''
    form.quantity = ''
    form.dueDate = ''
  } catch (err) {
    formErrors.value = err.details || { general: err.message }
  } finally {
    saving.value = false
  }
}

// ---------- Status buttons ----------
const statusMessage = ref('')

async function onStatusClick(order, newStatus) {
  statusMessage.value = ''
  try {
    await store.changeStatus(order.id, newStatus)
    statusMessage.value = `${formatId(order.id)} is now ${newStatus}`
  } catch (err) {
    statusMessage.value = `Could not update ${formatId(order.id)}: ${err.message}`
  }
}
</script>

<template>
  <!-- Not logged in → login screen -->
  <LoginForm v-if="!auth.isLoggedIn" />

  <!-- Logged in → the dashboard -->
  <main v-else class="page">
    <header class="topbar">
      <h1>Production Orders (practice)</h1>
      <div class="user">
        Signed in as <strong>{{ auth.user?.username }}</strong>
        <button type="button" @click="auth.logout()">Sign out</button>
      </div>
    </header>

    <OrderSummary />

    <form class="card" @submit.prevent="submitForm" novalidate>
      <h2>New production order</h2>

      <label for="productName">Product name</label>
      <input id="productName" v-model="form.productName" />
      <p v-if="formErrors.productName" class="error">{{ formErrors.productName }}</p>

      <label for="quantity">Quantity</label>
      <input id="quantity" v-model="form.quantity" type="number" min="1" step="1" />
      <p v-if="formErrors.quantity" class="error">{{ formErrors.quantity }}</p>

      <label for="dueDate">Due date</label>
      <input id="dueDate" v-model="form.dueDate" type="date" :min="today" />
      <p v-if="formErrors.dueDate" class="error">{{ formErrors.dueDate }}</p>

      <p v-if="formErrors.general" class="error">{{ formErrors.general }}</p>

      <button type="submit" :disabled="saving">
        {{ saving ? 'Creating…' : 'Create order' }}
      </button>
      <p v-if="successMessage" class="success">{{ successMessage }}</p>
    </form>

    <button @click="store.loadOrders()" :disabled="store.loading">
      {{ store.loading ? 'Loading…' : 'Refresh' }}
    </button>
    <p v-if="store.error" class="error">{{ store.error }}</p>
    <p role="status" class="status-msg">{{ statusMessage }}</p>

    <OrderTable
      :orders="store.orders"
      :loading="store.loading"
      :updating-id="store.updatingId"
      @change-status="onStatusClick"
    />
  </main>
</template>

<style scoped>
.page { font-family: sans-serif; padding: 2rem; max-width: 960px; margin: 0 auto; text-align: left; }
.topbar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
.topbar h1 { margin: 0; }
.user { display: flex; align-items: center; gap: 0.5rem; color: #666; }
.card { display: flex; flex-direction: column; gap: 0.4rem; max-width: 360px;
        padding: 1rem; border: 1px solid #ccc; border-radius: 8px; margin-bottom: 1.5rem; }
.card h2 { margin: 0 0 0.5rem; font-size: 1.1rem; }
label { font-weight: bold; margin-top: 0.4rem; }
input { padding: 0.5rem; font-size: 1rem; }
.error { color: red; margin: 0; font-size: 0.9rem; }
.success { color: green; margin: 0; }
.status-msg { color: green; min-height: 1.2em; margin: 0.5rem 0 0; }

@media (max-width: 640px) {
  .page { padding: 1rem; }
  .card { max-width: none; }
}
</style>