<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const username = ref('manager')
const password = ref('')
const error = ref('')
const submitting = ref(false)

async function submit() {
  error.value = ''
  submitting.value = true
  try {
    await auth.login(username.value, password.value)
  } catch (err) {
    error.value = err.details?.credentials || err.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="login">
    <form class="card" @submit.prevent="submit" novalidate>
      <h1>Production Orders</h1>
      <p class="hint">Sign in to continue</p>

      <p v-if="auth.message" class="error" role="alert">{{ auth.message }}</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>

      <label for="username">Username</label>
      <input id="username" v-model="username" autocomplete="username" />

      <label for="password">Password</label>
      <input id="password" v-model="password" type="password" autocomplete="current-password" />

      <button type="submit" :disabled="submitting">
        {{ submitting ? 'Signing in…' : 'Sign in' }}
      </button>
      <p class="hint">Practice login: manager / sudu2026</p>
    </form>
  </main>
</template>

<style scoped>
.login { min-height: 100vh; display: grid; place-items: center; padding: 1rem; font-family: sans-serif; }
.card { display: flex; flex-direction: column; gap: 0.5rem; width: 100%; max-width: 340px;
        padding: 1.5rem; border: 1px solid #ccc; border-radius: 8px; }
h1 { margin: 0; font-size: 1.4rem; }
.hint { margin: 0; color: #666; font-size: 0.9rem; }
label { font-weight: bold; margin-top: 0.4rem; }
input { padding: 0.5rem; font-size: 1rem; }
button { margin-top: 0.8rem; padding: 0.5rem; }
.error { color: red; margin: 0; }
</style>