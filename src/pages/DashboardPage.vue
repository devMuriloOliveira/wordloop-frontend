<script setup>
import { ref, onMounted, computed } from 'vue'

import api from '../services/api'
import { translateText } from '../services/translate'

const user = ref(null)
const dashboardStats = ref(null)

const totalWords = ref(0)
const words = ref([])

const newDailyGoal = ref(1)

const streakDays = ref([])
const streakLoading = ref(false)

const streakCompletedCount = computed(() => {
  return streakDays.value.filter((day) => day.completed).length
})

const currentStreak = computed(() => {
  let streak = 0
  for (let i = streakDays.value.length - 1; i >= 0; i--) {
    if (streakDays.value[i].completed) streak++
    else break
  }
  return streak
})

const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const hoveredDayKey = ref(null)

const todayDateStr = computed(() => {
  const today = new Date()
  const y = today.getFullYear()
  const m = String(today.getMonth() + 1).padStart(2, '0')
  const d = String(today.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
})

const calendarPeriodLabel = computed(() => {
  if (!streakDays.value.length) return ''

  const first = new Date(`${streakDays.value[0].date}T12:00:00`)
  const last = new Date(`${streakDays.value[streakDays.value.length - 1].date}T12:00:00`)

  if (first.getMonth() === last.getMonth() && first.getFullYear() === last.getFullYear()) {
    return formatMonthYear(last)
  }

  return `${formatMonthYear(first, true)} – ${formatMonthYear(last)}`
})

function formatMonthYear(date, shortMonth = false) {
  const formatted = date.toLocaleDateString('pt-BR', {
    month: shortMonth ? 'short' : 'long',
    year: 'numeric'
  })

  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

const calendarCells = computed(() => {
  if (!streakDays.value.length) return []

  const cells = []
  const firstDate = new Date(`${streakDays.value[0].date}T12:00:00`)
  const startPad = firstDate.getDay()

  for (let i = 0; i < startPad; i++) {
    cells.push({ type: 'pad', key: `pad-start-${i}` })
  }

  for (const day of streakDays.value) {
    const dateObj = new Date(`${day.date}T12:00:00`)

    cells.push({
      type: 'day',
      key: day.date,
      dayNumber: dateObj.getDate(),
      isToday: day.date === todayDateStr.value,
      status: getDayStatus(day),
      day
    })
  }

  const remainder = cells.length % 7
  if (remainder) {
    for (let i = 0; i < 7 - remainder; i++) {
      cells.push({ type: 'pad', key: `pad-end-${i}` })
    }
  }

  return cells
})

const streakMotivation = computed(() => {
  if (currentStreak.value === 0) return 'Comece hoje e inicie sua ofensiva!'
  if (currentStreak.value === 1) return 'Ótimo começo — volte amanhã!'
  if (currentStreak.value < 7) return 'Continue assim, você está pegando ritmo!'
  return 'Ofensiva em chamas — não pare agora!'
})

function getDayStatus(day) {
  if (day.completed) return 'done'
  if (day.wordsCount > 0) return 'partial'
  return 'empty'
}

function formatDayDate(dateStr) {
  return new Date(`${dateStr}T12:00:00`).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  })
}

function getDayTooltipTitle(day) {
  if (day.completed) return 'Meta concluída'
  if (day.wordsCount > 0) return 'Em progresso'
  return 'Sem atividade'
}

function getDayTooltipDetail(day) {
  const wordLabel = day.wordsCount === 1 ? 'palavra' : 'palavras'
  return `${day.wordsCount} ${wordLabel} · meta ${day.dailyGoal}`
}

const yearProjection = computed(() => {
  return user.value?.dailyGoal ? user.value.dailyGoal * 365 : 0
})

const progressText = computed(() => {
  return `${totalWords.value}/${yearProjection.value}`
})

const progressPercent = computed(() => {
  if (!yearProjection.value) return 0
  return Math.min(100, Math.round((totalWords.value / yearProjection.value) * 100))
})

const wordsToday = computed(() => dashboardStats.value?.wordsToday ?? 0)

const englishWord = ref('')
const portugueseWord = ref('')
const englishSentence = ref('')
const portugueseSentence = ref('')

const editingWordId = ref(null)

const editEnglishWord = ref('')
const editPortugueseWord = ref('')
const editEnglishSentence = ref('')
const editPortugueseSentence = ref('')

const currentPage = ref(1)
const wordsPerPage = 5

const paginatedWords = computed(() => {
  const start = (currentPage.value - 1) * wordsPerPage
  const end = start + wordsPerPage

  return words.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(words.value.length / wordsPerPage)
})

function startEdit(word) {
  editingWordId.value = word.id

  editEnglishWord.value = word.englishWord
  editPortugueseWord.value = word.portugueseWord
  editEnglishSentence.value = word.englishSentence
  editPortugueseSentence.value = word.portugueseSentence
}

function cancelEdit() {
  editingWordId.value = null

  editEnglishWord.value = ''
  editPortugueseWord.value = ''
  editEnglishSentence.value = ''
  editPortugueseSentence.value = ''
}

async function handleUpdateWord(wordId) {
  try {
    const token = localStorage.getItem('token')

    await api.put(
      `/words/${wordId}`,
      {
        englishWord: editEnglishWord.value,
        portugueseWord: editPortugueseWord.value,
        englishSentence: editEnglishSentence.value,
        portugueseSentence: editPortugueseSentence.value
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    cancelEdit()
    loadDashboard()
  } catch (error) {
    alert('Erro ao editar palavra')
  }
}

async function handleDeleteWord(wordId) {
  const confirmDelete = confirm('Tem certeza que deseja excluir essa palavra?')

  if (!confirmDelete) return

  try {
    const token = localStorage.getItem('token')

    await api.delete(`/words/${wordId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    loadDashboard()
  } catch (error) {
    alert('Erro ao excluir palavra')
  }
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

function previousPage() {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

async function loadDashboard() {
  try {
    const token = localStorage.getItem('token')

    const headers = {
      Authorization: `Bearer ${token}`
    }

    const [userResponse, wordsResponse, statsResponse] = await Promise.all([
      api.get('/me', { headers }),
      api.get('/words', { headers }),
      api.get('/dashboard', { headers })
    ])

    user.value = userResponse.data
    dashboardStats.value = statsResponse.data

    newDailyGoal.value = userResponse.data.dailyGoal

    words.value = wordsResponse.data

    totalWords.value = wordsResponse.data.length
  } catch (error) {
    console.log(error)
  }
}

async function handleCreateWord() {
  try {
    const token = localStorage.getItem('token')

    await api.post(
      '/words',
      {
        englishWord: englishWord.value,
        portugueseWord: portugueseWord.value,
        englishSentence: englishSentence.value,
        portugueseSentence: portugueseSentence.value
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    englishWord.value = ''
    portugueseWord.value = ''
    englishSentence.value = ''
    portugueseSentence.value = ''

    loadDashboard()
    loadStreak()
  } catch (error) {
    console.log(error)
  }
}

async function handleUpdateDailyGoal() {
  try {
    const token = localStorage.getItem('token')

    const response = await api.put(
      '/me/daily-goal',
      {
        dailyGoal: Number(newDailyGoal.value)
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    user.value = response.data
    newDailyGoal.value = response.data.dailyGoal
    loadStreak()
  } catch (error) {
    alert('Erro ao atualizar meta diária')
  }
}

async function handleTranslateWord() {
  if (!portugueseWord.value) return

  englishWord.value = await translateText(portugueseWord.value, 'pt', 'en')
}

async function handleTranslateSentence() {
  if (!portugueseSentence.value) return

  englishSentence.value = await translateText(portugueseSentence.value, 'pt', 'en')
}

function speakEnglish(text) {
  const utterance = new SpeechSynthesisUtterance(text)

  utterance.lang = 'en-US'

  window.speechSynthesis.speak(utterance)
}

async function loadStreak() {
  streakLoading.value = true
  try {
    const token = localStorage.getItem('token')

    const response = await api.get('/streak', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    streakDays.value = response.data
  } catch (error) {
    console.log(error)
  } finally {
    streakLoading.value = false
  }
}

onMounted(() => {
  loadDashboard()
  loadStreak()
})
</script>

<template>
  <div class="page">
    <div class="page-container animate-in">
      <header class="dash-hero">
        <div class="dash-hero__content">
          <p class="eyebrow">WordLoop</p>
          <h1 class="page-title">Olá, {{ user?.name || 'estudante' }} 👋</h1>
          <p class="page-subtitle">
            Continue expandindo seu vocabulário hoje.
          </p>
        </div>
        <div class="dash-hero__decoration" aria-hidden="true">
          <span>📖</span>
        </div>
      </header>

      <section class="stat-grid">
        <article class="stat-tile">
          <span class="stat-tile__icon stat-tile__icon--primary" aria-hidden="true">📚</span>
          <div>
            <p class="stat-tile__label">Total de palavras</p>
            <p class="stat-tile__value stat-tile__value--primary">{{ totalWords }}</p>
          </div>
        </article>

        <article class="stat-tile">
          <span class="stat-tile__icon stat-tile__icon--amber" aria-hidden="true">🎯</span>
          <div class="stat-tile__body--goal">
            <p class="stat-tile__label">Meta diária</p>
            <form class="goal-inline" @submit.prevent="handleUpdateDailyGoal">
              <input
                v-model="newDailyGoal"
                class="wl-input goal-inline__input"
                type="number"
                min="1"
                aria-label="Meta diária de palavras"
              />
              <button type="submit" class="btn btn--secondary btn--xs">Salvar</button>
            </form>
          </div>
        </article>

        <article class="stat-tile">
          <span class="stat-tile__icon stat-tile__icon--green" aria-hidden="true">✅</span>
          <div>
            <p class="stat-tile__label">Palavras hoje</p>
            <p class="stat-tile__value">{{ wordsToday }}</p>
            <p class="stat-tile__hint">adicionadas hoje</p>
          </div>
        </article>

        <article class="stat-tile">
          <span class="stat-tile__icon stat-tile__icon--fire" aria-hidden="true">🔥</span>
          <div>
            <p class="stat-tile__label">Sequência atual</p>
            <p class="stat-tile__value">{{ currentStreak }}</p>
            <p class="stat-tile__hint">{{ currentStreak === 1 ? 'dia' : 'dias' }} seguidos</p>
          </div>
        </article>
      </section>

      <section class="premium-card card card--padded">
        <div class="premium-card__header">
          <div>
            <h2>Projeção anual</h2>
            <p class="premium-card__subtitle">
              Até <strong>{{ yearProjection }}</strong> palavras em 1 ano com sua meta atual
            </p>
          </div>
          <div class="premium-card__percent">{{ progressPercent }}%</div>
        </div>

        <div class="progress-block">
          <div class="progress-meta">
            <span>Progresso do ano</span>
            <span>{{ progressText }}</span>
          </div>
          <div
            class="progress-track progress-track--lg"
            role="progressbar"
            :aria-valuenow="progressPercent"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div class="progress-fill" :style="{ width: `${progressPercent}%` }" />
          </div>
        </div>

        <div class="streak-block">
          <div class="streak-block__top">
            <div class="streak-hero" :class="{ 'streak-hero--active': currentStreak > 0 }">
              <div class="streak-hero__badge" aria-hidden="true">
                <span class="streak-hero__fire">🔥</span>
                <span class="streak-hero__count">{{ currentStreak }}</span>
              </div>
              <div class="streak-hero__body">
                <p class="streak-hero__label">Ofensiva</p>
                <p class="streak-hero__title">
                  {{ currentStreak }}
                  {{ currentStreak === 1 ? 'dia seguido' : 'dias seguidos' }}
                </p>
                <p class="streak-hero__motivation">{{ streakMotivation }}</p>
              </div>
            </div>

            <p v-if="streakDays.length" class="streak-summary">
              <span class="streak-summary__chip">
                <strong>{{ streakCompletedCount }}</strong>/{{ streakDays.length }} metas batidas
              </span>
            </p>
          </div>

          <div class="streak-calendar-panel">
            <div class="streak-calendar-panel__head">
              <p v-if="calendarPeriodLabel" class="streak-calendar-panel__period">
                {{ calendarPeriodLabel }}
              </p>
              <div class="streak-legend">
                <span class="legend-dot legend-dot--done">Meta batida</span>
                <span class="legend-dot legend-dot--partial">Em progresso</span>
                <span class="legend-dot legend-dot--empty">Sem atividade</span>
              </div>
            </div>

            <div v-if="streakLoading" class="streak-loading">Carregando calendário...</div>

            <div v-else class="streak-calendar-wrap">
              <div class="streak-calendar">
                <div class="streak-calendar__weekdays" aria-hidden="true">
                  <span v-for="label in WEEKDAY_LABELS" :key="label">{{ label }}</span>
                </div>

                <div class="streak-calendar__grid" role="grid" aria-label="Últimos 30 dias de estudo">
                  <template v-for="cell in calendarCells">
                    <div
                      v-if="cell.type === 'pad'"
                      :key="cell.key"
                      class="cal-cell cal-cell--pad"
                      role="presentation"
                    />

                    <button
                      v-else
                      :key="cell.key"
                      type="button"
                      class="cal-cell"
                      :class="[
                        `cal-cell--${cell.status}`,
                        { 'cal-cell--today': cell.isToday }
                      ]"
                      role="gridcell"
                      :aria-label="`${formatDayDate(cell.day.date)} — ${getDayTooltipDetail(cell.day)}`"
                      @mouseenter="hoveredDayKey = cell.key"
                      @mouseleave="hoveredDayKey = null"
                      @focus="hoveredDayKey = cell.key"
                      @blur="hoveredDayKey = null"
                    >
                      <span class="cal-cell__num">{{ cell.dayNumber }}</span>
                      <span
                        v-if="cell.status === 'done'"
                        class="cal-cell__check"
                        aria-hidden="true"
                      >✓</span>

                      <span
                        v-show="hoveredDayKey === cell.key"
                        class="cal-tooltip"
                        role="tooltip"
                      >
                        <span class="cal-tooltip__date">{{ formatDayDate(cell.day.date) }}</span>
                        <span class="cal-tooltip__status">{{ getDayTooltipTitle(cell.day) }}</span>
                        <span class="cal-tooltip__detail">{{ getDayTooltipDetail(cell.day) }}</span>
                      </span>
                    </button>
                  </template>
                </div>
              </div>
            </div>

            <p class="streak-calendar-caption">Últimos 30 dias</p>
          </div>
        </div>
      </section>

      <section class="card card--padded add-word-section">
        <div class="card-header">
          <h2>Adicionar palavra</h2>
          <p>Digite em português, traduza para inglês e ouça a pronúncia.</p>
        </div>

        <form class="add-word-form" @submit.prevent="handleCreateWord">
          <div class="add-word-grid">
            <div class="add-word-field">
              <label class="wl-label">Palavra (PT)</label>
              <input
                v-model="portugueseWord"
                class="wl-input"
                placeholder="Ex: aprender"
              />
              <div class="add-word-actions">
                <button type="button" class="btn btn--secondary btn--sm" @click="handleTranslateWord">
                  <span aria-hidden="true">🌐</span> Traduzir
                </button>
              </div>
              <p class="add-word-translate-hint">
                A tradução automática pode não acertar em algumas palavras.
              </p>
            </div>

            <div class="add-word-field">
              <label class="wl-label">Palavra (EN)</label>
              <input
                v-model="englishWord"
                class="wl-input"
                placeholder="Ex: learn"
              />
              <div class="add-word-actions">
                <button
                  type="button"
                  class="btn btn--secondary btn--sm"
                  @click="speakEnglish(englishWord)"
                >
                  <span aria-hidden="true">🔊</span> Ouvir
                </button>
              </div>
            </div>

            <div class="add-word-field add-word-field--wide">
              <label class="wl-label">Frase (PT)</label>
              <input
                v-model="portugueseSentence"
                class="wl-input"
                placeholder="Ex: Eu quero aprender inglês"
              />
              <div class="add-word-actions">
                <button type="button" class="btn btn--secondary btn--sm" @click="handleTranslateSentence">
                  <span aria-hidden="true">🌐</span> Traduzir frase
                </button>
              </div>
            </div>

            <div class="add-word-field add-word-field--wide">
              <label class="wl-label">Frase (EN)</label>
              <input
                v-model="englishSentence"
                class="wl-input"
                placeholder="Ex: I want to learn English"
              />
              <div class="add-word-actions">
                <button
                  type="button"
                  class="btn btn--secondary btn--sm"
                  @click="speakEnglish(englishSentence)"
                >
                  <span aria-hidden="true">🔊</span> Ouvir frase
                </button>
              </div>
            </div>
          </div>

          <button type="submit" class="btn btn--primary add-word-submit">
            Salvar palavra
          </button>
        </form>
      </section>

      <section class="card card--padded words-section">
        <div class="card-header words-section__header">
          <div>
            <h2>Últimas palavras</h2>
            <p>Seu vocabulário recente</p>
          </div>
        </div>

        <div v-if="!words.length" class="words-empty">
          <span aria-hidden="true">📝</span>
          <p>Nenhuma palavra cadastrada ainda. Adicione a primeira acima!</p>
        </div>

        <div v-else class="words-list">
          <article
            v-for="word in paginatedWords"
            :key="word.id"
            class="word-item"
          >
            <div v-if="editingWordId === word.id" class="word-item__edit">
              <div class="edit-grid">
                <input v-model="editEnglishWord" class="wl-input" placeholder="Palavra em inglês" />
                <input v-model="editPortugueseWord" class="wl-input" placeholder="Tradução" />
                <input
                  v-model="editEnglishSentence"
                  class="wl-input edit-grid__wide"
                  placeholder="Frase em inglês"
                />
                <input
                  v-model="editPortugueseSentence"
                  class="wl-input edit-grid__wide"
                  placeholder="Tradução da frase"
                />
              </div>
              <div class="word-item__actions">
                <button type="button" class="btn btn--primary btn--sm" @click="handleUpdateWord(word.id)">
                  Salvar
                </button>
                <button type="button" class="btn btn--ghost btn--sm" @click="cancelEdit">
                  Cancelar
                </button>
              </div>
            </div>

            <div v-else class="word-item__view">
              <div class="word-item__main">
                <h3 class="word-item__title">
                  <span class="word-item__en">{{ word.englishWord }}</span>
                  <span class="word-item__sep">—</span>
                  <span class="word-item__pt">{{ word.portugueseWord }}</span>
                </h3>
                <p v-if="word.englishSentence" class="word-item__sentence">{{ word.englishSentence }}</p>
                <p v-if="word.portugueseSentence" class="word-item__sentence word-item__sentence--muted">
                  {{ word.portugueseSentence }}
                </p>
              </div>
              <div class="word-item__toolbar">
                <button
                  type="button"
                  class="btn btn--ghost btn--icon btn--xs"
                  title="Ouvir palavra"
                  @click="speakEnglish(word.englishWord)"
                >
                  🔊
                </button>
                <button
                  v-if="word.englishSentence"
                  type="button"
                  class="btn btn--ghost btn--icon btn--xs"
                  title="Ouvir frase"
                  @click="speakEnglish(word.englishSentence)"
                >
                  🎧
                </button>
                <button
                  type="button"
                  class="btn btn--ghost btn--icon btn--xs"
                  title="Editar"
                  @click="startEdit(word)"
                >
                  ✏️
                </button>
                <button
                  type="button"
                  class="btn btn--ghost btn--icon btn--xs word-item__delete"
                  title="Excluir"
                  @click="handleDeleteWord(word.id)"
                >
                  🗑️
                </button>
              </div>
            </div>
          </article>

          <div v-if="totalPages > 1" class="pagination">
            <button
              type="button"
              class="btn btn--ghost btn--sm"
              :disabled="currentPage === 1"
              @click="previousPage"
            >
              ← Anterior
            </button>
            <span class="pagination__info">Página {{ currentPage }} de {{ totalPages }}</span>
            <button
              type="button"
              class="btn btn--ghost btn--sm"
              :disabled="currentPage === totalPages"
              @click="nextPage"
            >
              Próxima →
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.dash-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.75rem;
  padding: 1.5rem 1.75rem;
  background: linear-gradient(135deg, var(--wl-surface) 0%, #f8f9ff 100%);
  border: 1px solid var(--wl-border);
  border-radius: var(--wl-radius-xl);
  box-shadow: var(--wl-shadow);
}

.dash-hero__decoration {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  font-size: 1.75rem;
  background: var(--wl-primary-soft);
  border-radius: var(--wl-radius-lg);
  flex-shrink: 0;
}

.goal-inline {
  display: flex;
  gap: 0.4rem;
  align-items: center;
  margin-top: 0.15rem;
}

.goal-inline__input {
  width: 4rem;
  height: 36px;
  padding: 0 0.5rem;
  font-size: 0.9rem;
  font-weight: 700;
  text-align: center;
}

.stat-tile__body--goal {
  flex: 1;
  min-width: 0;
}

.premium-card {
  margin-bottom: 1.25rem;
  border-radius: var(--wl-radius-xl);
  background: linear-gradient(180deg, var(--wl-surface) 0%, #fafbff 100%);
}

.premium-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.premium-card__header h2 {
  margin: 0 0 0.25rem;
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.premium-card__subtitle {
  margin: 0;
  font-size: 0.9rem;
  color: var(--wl-text-muted);
}

.premium-card__subtitle strong {
  color: var(--wl-primary);
  font-weight: 700;
}

.premium-card__percent {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--wl-primary);
  line-height: 1;
}

.progress-block {
  margin-bottom: 1.1rem;
}

.progress-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--wl-text-muted);
}

.streak-block {
  padding-top: 1rem;
  border-top: 1px solid var(--wl-border);
}

.streak-block__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  margin-bottom: 0.85rem;
}

.streak-hero {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-width: 0;
}

.streak-hero__badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 3.25rem;
  height: 3.25rem;
  background: linear-gradient(145deg, #fff7ed 0%, #ffedd5 100%);
  border: 1px solid #fed7aa;
  border-radius: var(--wl-radius-lg);
  box-shadow: 0 4px 14px rgba(245, 158, 11, 0.15);
  flex-shrink: 0;
}

.streak-hero--active .streak-hero__badge {
  background: linear-gradient(145deg, #fef3c7 0%, #fde68a 100%);
  box-shadow: 0 6px 18px rgba(245, 158, 11, 0.22);
}

.streak-hero__fire {
  font-size: 1.15rem;
  line-height: 1;
  animation: wl-pulse 2s ease-in-out infinite;
}

.streak-hero__count {
  margin-top: 0.1rem;
  font-size: 1rem;
  font-weight: 800;
  line-height: 1;
  color: #c2410c;
}

.streak-hero__label {
  margin: 0 0 0.1rem;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--wl-accent);
}

.streak-hero__title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--wl-text);
}

.streak-hero__motivation {
  margin: 0.2rem 0 0;
  font-size: 0.78rem;
  color: var(--wl-text-muted);
}

.streak-summary {
  margin: 0;
}

.streak-summary__chip {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.65rem;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--wl-text-muted);
  background: var(--wl-bg);
  border: 1px solid var(--wl-border);
  border-radius: 999px;
}

.streak-summary__chip strong {
  margin-right: 0.1rem;
  color: var(--wl-secondary);
  font-weight: 800;
}

.streak-calendar-panel {
  padding: 0.85rem 0.95rem 0.75rem;
  background: var(--wl-bg);
  border: 1px solid var(--wl-border);
  border-radius: var(--wl-radius-lg);
  overflow: visible;
}

.streak-calendar-panel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
  margin-bottom: 0.65rem;
}

.streak-calendar-panel__period {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--wl-text);
}

.streak-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem 0.85rem;
  font-size: 0.68rem;
  color: var(--wl-text-muted);
}

.legend-dot {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.legend-dot::before {
  content: '';
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.legend-dot--done::before {
  background: var(--wl-secondary);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06);
}

.legend-dot--partial::before {
  background: #fde68a;
  box-shadow: inset 0 0 0 1px #f59e0b;
}

.legend-dot--empty::before {
  background: #e8edf4;
  box-shadow: inset 0 0 0 1px var(--wl-border);
}

.streak-calendar-wrap {
  display: flex;
  justify-content: flex-start;
}

.streak-calendar {
  width: 100%;
}

.streak-calendar__weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
  margin-bottom: 4px;
}

.streak-calendar__weekdays span {
  font-size: 0.62rem;
  font-weight: 700;
  text-align: center;
  color: var(--wl-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.streak-calendar__grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
}

.cal-cell {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1;
  min-height: 0;
  padding: 0;
  font: inherit;
  color: inherit;
  background: #e8edf4;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: default;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    border-color 0.15s ease;
}

.cal-cell--pad {
  background: transparent;
  border: none;
  pointer-events: none;
}

button.cal-cell {
  cursor: pointer;
}

button.cal-cell:hover,
button.cal-cell:focus-visible {
  transform: translateY(-2px) scale(1.06);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
  z-index: 2;
  outline: none;
}

button.cal-cell:focus-visible {
  box-shadow:
    0 0 0 2px var(--wl-surface),
    0 0 0 4px var(--wl-primary-ring);
}

.cal-cell--partial {
  background: linear-gradient(180deg, #fef9c3 0%, #fde68a 100%);
  border-color: #fbbf24;
}

.cal-cell--done {
  background: linear-gradient(180deg, #4ade80 0%, var(--wl-secondary) 100%);
  border-color: #16a34a;
}

.cal-cell--done .cal-cell__num {
  color: #fff;
  font-weight: 700;
}

.cal-cell--partial .cal-cell__num {
  color: #92400e;
  font-weight: 600;
}

.cal-cell--empty .cal-cell__num {
  color: #94a3b8;
  font-weight: 500;
}

.cal-cell--today {
  box-shadow: inset 0 0 0 2px var(--wl-primary);
}

.cal-cell--today.cal-cell--done {
  box-shadow: inset 0 0 0 2px #fff;
}

.cal-cell__num {
  font-size: 0.62rem;
  line-height: 1;
}

.cal-cell__check {
  position: absolute;
  right: 2px;
  bottom: 2px;
  font-size: 0.45rem;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.95);
  line-height: 1;
}

.cal-tooltip {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.1rem;
  min-width: 7.5rem;
  padding: 0.45rem 0.55rem;
  font-size: 0.68rem;
  font-weight: 500;
  line-height: 1.3;
  color: #fff;
  text-align: center;
  white-space: nowrap;
  pointer-events: none;
  background: var(--wl-text);
  border-radius: 8px;
  box-shadow: var(--wl-shadow);
}

.cal-tooltip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  width: 0;
  height: 0;
  border: 5px solid transparent;
  border-top-color: var(--wl-text);
  transform: translateX(-50%);
}

.cal-tooltip__date {
  font-size: 0.62rem;
  font-weight: 600;
  color: #cbd5e1;
  text-transform: capitalize;
}

.cal-tooltip__status {
  font-weight: 700;
}

.cal-tooltip__detail {
  font-size: 0.62rem;
  color: #e2e8f0;
}

.streak-calendar-caption {
  margin: 0.5rem 0 0;
  font-size: 0.7rem;
  color: var(--wl-text-muted);
  text-align: center;
}

.streak-loading {
  padding: 1rem;
  text-align: center;
  font-size: 0.85rem;
  color: var(--wl-text-muted);
}

@media (min-width: 769px) {
  .streak-block__top {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.75rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--wl-border);
  }

  .streak-hero__badge {
    width: 2.85rem;
    height: 2.85rem;
  }

  .streak-hero__title {
    font-size: 1.05rem;
  }

  .streak-summary__chip {
    width: auto;
    white-space: nowrap;
  }

  .streak-calendar-panel {
    padding: 0.75rem 1rem;
  }

  .streak-calendar-panel__head {
    margin-bottom: 0.6rem;
  }

  .streak-calendar-wrap {
    justify-content: center;
  }

  .streak-calendar {
    width: fit-content;
  }

  .streak-calendar__weekdays span {
    font-size: 0.6rem;
  }

  .streak-calendar__weekdays,
  .streak-calendar__grid {
    width: fit-content;
    gap: 5px;
    grid-template-columns: repeat(7, 34px);
    grid-auto-rows: 34px;
  }

  .cal-cell {
    width: 34px;
    height: 34px;
    min-height: 34px;
    aspect-ratio: auto;
    border-radius: 6px;
  }

  .cal-cell--pad {
    width: 34px;
    height: 34px;
    min-height: 34px;
  }

  .cal-cell__num {
    font-size: 0.65rem;
  }

  .cal-cell__check {
    right: 3px;
    bottom: 3px;
    font-size: 0.48rem;
  }

  .streak-calendar-caption {
    text-align: center;
  }
}

.add-word-section {
  margin-bottom: 1.25rem;
}

.add-word-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem 1rem;
  margin-bottom: 1.25rem;
}

.add-word-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.add-word-field--wide {
  grid-column: 1 / -1;
}

.add-word-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.add-word-translate-hint {
  margin: -0.15rem 0 0;
  font-size: 0.7rem;
  line-height: 1.35;
  color: var(--wl-text-muted);
  opacity: 0.75;
}

.add-word-submit {
  width: 100%;
  max-width: 220px;
  height: 48px;
}

.words-section {
  margin-bottom: 0;
}

.words-section__header {
  margin-bottom: 1rem;
}

.words-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2.5rem 1rem;
  text-align: center;
  font-size: 2rem;
  color: var(--wl-text-muted);
  background: var(--wl-bg);
  border: 2px dashed var(--wl-border);
  border-radius: var(--wl-radius-lg);
}

.words-empty p {
  margin: 0;
  font-size: 0.95rem;
}

.words-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.word-item {
  padding: 1rem 1.15rem;
  background: var(--wl-bg);
  border: 1px solid var(--wl-border);
  border-radius: var(--wl-radius-lg);
  transition:
    border-color var(--wl-transition),
    box-shadow var(--wl-transition),
    transform var(--wl-transition);
}

.word-item:hover {
  border-color: #cbd5e1;
  box-shadow: var(--wl-shadow-sm);
  transform: translateY(-1px);
}

.word-item__view {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.word-item__main {
  flex: 1;
  min-width: 0;
}

.word-item__title {
  margin: 0 0 0.35rem;
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.3;
}

.word-item__en {
  color: var(--wl-primary);
}

.word-item__sep {
  margin: 0 0.25rem;
  color: var(--wl-border);
  font-weight: 400;
}

.word-item__pt {
  color: var(--wl-text);
}

.word-item__sentence {
  margin: 0 0 0.2rem;
  font-size: 0.88rem;
  line-height: 1.45;
  color: var(--wl-text);
}

.word-item__sentence--muted {
  color: var(--wl-text-muted);
}

.word-item__toolbar {
  display: flex;
  gap: 0.25rem;
  flex-shrink: 0;
}

.word-item__delete:hover {
  color: var(--wl-danger);
  border-color: #fecaca;
  background: var(--wl-danger-soft);
}

.word-item__edit {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.edit-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
}

.edit-grid__wide {
  grid-column: 1 / -1;
}

.word-item__actions {
  display: flex;
  gap: 0.5rem;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 0.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--wl-border);
}

.pagination__info {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--wl-text-muted);
}

@media (max-width: 768px) {
  .dash-hero {
    flex-direction: column;
    padding: 1.25rem 1rem;
  }

  .dash-hero__decoration {
    display: none;
  }

  .premium-card__header {
    flex-direction: column;
  }

  .streak-block {
    display: block;
  }

  .streak-block__top {
    flex-direction: column;
    align-items: stretch;
  }

  .streak-summary {
    align-self: flex-start;
  }

  .streak-summary__chip {
    width: auto;
    justify-content: flex-start;
  }

  .streak-calendar-wrap {
    justify-content: stretch;
  }

  .streak-calendar__weekdays,
  .streak-calendar__grid {
    max-width: none;
    grid-template-columns: repeat(7, 1fr);
  }

  .streak-calendar-caption {
    text-align: center;
    max-width: none;
  }

  .streak-calendar__weekdays {
    gap: 5px;
    margin-bottom: 6px;
  }

  .streak-calendar__weekdays span {
    font-size: 0.68rem;
  }

  .streak-calendar__grid {
    gap: 5px;
  }

  .cal-cell {
    border-radius: 8px;
  }

  .cal-cell__num {
    font-size: 0.78rem;
  }

  .cal-cell__check {
    right: 3px;
    bottom: 3px;
    font-size: 0.55rem;
  }

  .add-word-grid {
    grid-template-columns: 1fr;
  }

  .add-word-submit {
    max-width: none;
    width: 100%;
  }

  .word-item__view {
    flex-direction: column;
  }

  .edit-grid {
    grid-template-columns: 1fr;
  }

  .edit-grid__wide {
    grid-column: auto;
  }
}
</style>
