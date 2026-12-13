import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'

createApp(App)
  .use(createPinia())   // plug Pinia into the app
  .mount('#app')