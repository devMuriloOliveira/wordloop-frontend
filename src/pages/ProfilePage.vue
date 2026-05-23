<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'

import api from '../services/api'

const router = useRouter()

const user = ref(null)
const stats = ref(null)
const dailyGoal = ref(1)
const loading = ref(true)
const savingGoal = ref(false)
const errorMessage = ref('')
const goalMessage = ref('')
const goalMessageType = ref('success')

const initials = computed(() => {
  const name = user.value?.name?.trim()
  if (!name) return '?'
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
})

const memberSince = computed(() => {
  if (!user.value?.createdAt) return ''
  return new Date(user.value.createdAt).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
})

const yearProjection = computed(() => stats.value?.yearProjection ?? dailyGoal.value * 365)

function authHeaders() {
  const token = localStorage.getItem('token')
  return { Authorization: `Bearer ${token}` }
}

async function loadProfile() {
  loading.value = true
  errorMessage.value = ''
  goalMessage.value = ''

  try {
    const headers = authHeaders()

    const [userResponse, statsResponse] = await Promise.all([
      api.get('/me', { headers }),
      api.get('/dashboard', { headers })
    ])

    user.value = userResponse.data
    stats.value = statsResponse.data
    dailyGoal.value = userResponse.data.dailyGoal
  } catch (error) {
    user.value = null
    stats.value = null
    errorMessage.value =
      error.response?.data?.error || 'Não foi possível carregar seu perfil. Tente novamente.'
  } finally {
    loading.value = false
  }
}

async function updateDailyGoal() {
  goalMessage.value = ''
  savingGoal.value = true

  try {
    const response = await api.put(
      '/me/daily-goal',
      { dailyGoal: Number(dailyGoal.value) },
      { headers: authHeaders() }
    )

    user.value = response.data
    dailyGoal.value = response.data.dailyGoal
    goalMessageType.value = 'success'
    goalMessage.value = 'Meta diária atualizada com sucesso.'

    const statsResponse = await api.get('/dashboard', { headers: authHeaders() })
    stats.value = statsResponse.data
  } catch (error) {
    goalMessageType.value = 'error'
    goalMessage.value =
      error.response?.data?.error || 'Erro ao atualizar meta. Tente novamente.'
  } finally {
    savingGoal.value = false
  }
}

function logout() {
  localStorage.removeItem('token')
  router.push('/')
}

onMounted(() => {
  loadProfile()
})
</script>

<template>
  <div class="page">
    <div class="page-container page-container--medium animate-in">
      <header class="page-hero page-hero--center">
        <p class="eyebrow">WordLoop</p>
        <h1 class="page-title">Meu perfil</h1>
        <p class="page-subtitle">Gerencie sua conta e acompanhe seu progresso de estudo.</p>
      </header>

      <div v-if="loading" class="profile-card card card--padded profile-card--centered">
        <p class="status-text">Carregando perfil...</p>
      </div>

      <div v-else-if="errorMessage" class="profile-card card card--padded profile-card--centered">
        <div class="empty-state">
          <span class="empty-state__icon" aria-hidden="true">👤</span>
          <p>{{ errorMessage }}</p>
          <div class="empty-actions">
            <button type="button" class="btn btn--primary" @click="loadProfile">Tentar novamente</button>
            <RouterLink to="/dashboard" class="btn btn--secondary">Ir para o dashboard</RouterLink>
          </div>
        </div>
      </div>

      <template v-else>
        <div class="profile-hero card card--padded">
          <div class="avatar" aria-hidden="true">{{ initials }}</div>
          <div class="hero-body">
            <h2>{{ user.name }}</h2>
            <p class="hero-email">{{ user.email }}</p>
            <p v-if="memberSince" class="hero-meta">Membro desde {{ memberSince }}</p>
          </div>
        </div>

        <section class="stat-grid profile-stats">
          <article class="stat-tile">
            <span class="stat-tile__icon stat-tile__icon--primary" aria-hidden="true">📚</span>
            <div>
              <p class="stat-tile__label">Total de palavras</p>
              <p class="stat-tile__value stat-tile__value--primary">{{ stats?.totalWords ?? 0 }}</p>
            </div>
          </article>

          <article class="stat-tile">
            <span class="stat-tile__icon stat-tile__icon--green" aria-hidden="true">✅</span>
            <div>
              <p class="stat-tile__label">Palavras hoje</p>
              <p class="stat-tile__value">{{ stats?.wordsToday ?? 0 }}</p>
            </div>
          </article>

          <article class="stat-tile stat-tile--wide">
            <span class="stat-tile__icon stat-tile__icon--amber" aria-hidden="true">📈</span>
            <div>
              <p class="stat-tile__label">Projeção anual</p>
              <p class="stat-tile__hint">
                Até <strong class="projection-strong">{{ yearProjection }}</strong> palavras em 1 ano
              </p>
            </div>
          </article>
        </section>

        <div class="profile-card card card--padded">
          <div class="card-header">
            <h3>Meta diária</h3>
            <p>Defina quantas palavras você quer aprender por dia.</p>
          </div>

          <form class="goal-form" @submit.prevent="updateDailyGoal">
            <div class="wl-field">
              <label class="wl-label" for="profile-daily-goal">Palavras por dia</label>
              <input
                id="profile-daily-goal"
                v-model="dailyGoal"
                class="wl-input"
                type="number"
                min="1"
                required
                :disabled="savingGoal"
              />
            </div>

            <p
              v-if="goalMessage"
              class="form-feedback"
              :class="goalMessageType === 'error' ? 'form-feedback--error' : 'form-feedback--success'"
              role="status"
            >
              {{ goalMessage }}
            </p>

            <div class="form-actions">
              <button type="submit" class="btn btn--primary" :disabled="savingGoal">
                {{ savingGoal ? 'Salvando...' : 'Salvar meta' }}
              </button>
              <RouterLink to="/dashboard" class="btn btn--secondary">Voltar ao dashboard</RouterLink>
            </div>
          </form>
        </div>

        <div class="profile-card card card--padded profile-card--danger">
          <div class="card-header">
            <h3>Sessão</h3>
            <p>Encerre sua sessão neste dispositivo.</p>
          </div>
          <button type="button" class="btn btn--danger" @click="logout">
            Sair da conta
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.profile-card {
  margin-bottom: 1rem;
  border-radius: var(--wl-radius-xl);
}

.profile-card--centered {
  text-align: center;
}

.profile-card--danger {
  border-color: #fecaca;
  background: linear-gradient(180deg, var(--wl-surface) 0%, var(--wl-danger-soft) 100%);
}

.profile-hero {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin-bottom: 1.25rem;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4.75rem;
  height: 4.75rem;
  font-size: 1.4rem;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, var(--wl-primary), #7c7ff5);
  border-radius: 50%;
  box-shadow: 0 4px 16px rgba(91, 95, 239, 0.35);
  flex-shrink: 0;
}

.hero-body {
  min-width: 0;
}

.hero-body h2 {
  margin: 0 0 0.25rem;
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.hero-email {
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
  color: var(--wl-text-muted);
  word-break: break-word;
}

.hero-meta {
  margin: 0;
  font-size: 0.82rem;
  color: var(--wl-text-muted);
}

.profile-stats {
  margin-bottom: 1.25rem;
}

.stat-tile--wide {
  grid-column: 1 / -1;
}

.projection-strong {
  color: var(--wl-primary);
  font-weight: 700;
}

.status-text {
  margin: 0;
  color: var(--wl-text-muted);
}

.goal-form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.form-feedback {
  margin: 0;
  padding: 0.65rem 0.85rem;
  font-size: 0.88rem;
  font-weight: 500;
  border-radius: var(--wl-radius-sm);
}

.form-feedback--success {
  color: #166534;
  background: var(--wl-success-soft);
}

.form-feedback--error {
  color: #991b1b;
  background: var(--wl-danger-soft);
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

@media (max-width: 560px) {
  .profile-hero {
    flex-direction: column;
    text-align: center;
  }

  .profile-stats {
    grid-template-columns: 1fr;
  }

  .stat-tile--wide {
    grid-column: auto;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions .btn {
    width: 100%;
  }
}
</style>
