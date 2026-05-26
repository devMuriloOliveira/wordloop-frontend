<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import api from '../services/api'

const HEALTH_ENDPOINT = '/'
const REQUEST_TIMEOUT = 15000
const RETRY_DELAY = 3000

const isReady = ref(false)
const attempts = ref(0)
const elapsed = ref(0)

let retryTimer = null
let elapsedTimer = null
let isUnmounted = false

const statusMessage = computed(() => {
  if (attempts.value <= 1) {
    return 'O servidor gratuito pode levar alguns segundos para iniciar. Aguarde, estamos conectando tudo para você.'
  }
  if (elapsed.value < 30) {
    return 'Ainda estamos acordando o servidor. Isso pode levar até 1 minuto na primeira vez.'
  }
  return 'O servidor está demorando mais que o normal. Continuamos tentando, não feche a página.'
})

async function checkServer() {
  if (isUnmounted) return

  attempts.value += 1

  try {
    const response = await api.get(HEALTH_ENDPOINT, {
      timeout: REQUEST_TIMEOUT,
      validateStatus: () => true,
    })

    if (isUnmounted) return

    if (response.status >= 200 && response.status < 300) {
  isReady.value = true
  return
}

    scheduleRetry()
  } catch (error) {
    if (isUnmounted) return
    scheduleRetry()
  }
}

function scheduleRetry() {
  retryTimer = setTimeout(checkServer, RETRY_DELAY)
}

onMounted(() => {
  elapsedTimer = setInterval(() => {
    elapsed.value += 1
  }, 1000)

  checkServer()
})

onBeforeUnmount(() => {
  isUnmounted = true
  if (retryTimer) clearTimeout(retryTimer)
  if (elapsedTimer) clearInterval(elapsedTimer)
})
</script>

<template>
  <div v-if="!isReady" class="wake-page" role="status" aria-live="polite">
    <div class="wake-card">
      <h1>Preparando o WordLoop...</h1>

      <p>{{ statusMessage }}</p>

      <div class="loader" aria-hidden="true"></div>

      <small v-if="attempts > 1">
        Tentativa {{ attempts }} · {{ elapsed }}s
      </small>
    </div>
  </div>

  <slot v-else />
</template>

<style scoped>
.wake-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #f5f7fb;
}

.wake-card {
  max-width: 420px;
  text-align: center;
  padding: 32px;
  background: #fff;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
}

.wake-card h1 {
  margin: 0 0 12px;
  font-size: 1.4rem;
  color: #1e293b;
}

.wake-card p {
  margin: 0;
  color: #475569;
  line-height: 1.5;
}

.loader {
  width: 36px;
  height: 36px;
  margin: 20px auto;
  border: 4px solid #e2e8f0;
  border-top-color: #5b5fef;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

small {
  display: block;
  margin-top: 8px;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
