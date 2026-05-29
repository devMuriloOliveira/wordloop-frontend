<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'

import api from '../services/api'
import { fetchPracticeWords, getApiErrorMessage } from '../services/practiceWords'

const PAIR_OPTIONS = [10, 20, 30]

const phase = ref('setup')
const selectedLimit = ref(10)
const words = ref([])
const visiblePairs = ref([])
const portugueseColumn = ref([])
const selectedEnglish = ref(null)
const selectedPortuguese = ref(null)
const matchedIds = ref([])
const wrongAttempts = ref(0)
const wrongWords = ref([])
const errorMessage = ref('')
const isLocked = ref(false)
const feedback = ref(null)

const maxVisible = 5

async function recordAnswer(wordId, isCorrect) {
  try {
    await api.post('/quiz/answer', { wordId, isCorrect })
  } catch {
    // não bloqueia o jogo se o registro falhar
  }
}

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5)
}

function syncPortugueseColumn() {
  portugueseColumn.value = shuffle(visiblePairs.value)
}

const progressPercent = computed(() => {
  if (!words.value.length) return 0
  return Math.round((matchedIds.value.length / words.value.length) * 100)
})

const progressLabel = computed(() => {
  return `${matchedIds.value.length} de ${words.value.length} pares`
})

function resetGameState() {
  words.value = []
  visiblePairs.value = []
  portugueseColumn.value = []
  selectedEnglish.value = null
  selectedPortuguese.value = null
  matchedIds.value = []
  wrongAttempts.value = 0
  wrongWords.value = []
  feedback.value = null
  isLocked.value = false
}

function addWrongWord(word) {
  if (wrongWords.value.some((item) => item.id === word.id)) return

  wrongWords.value.push({
    id: word.id,
    englishWord: word.englishWord,
    portugueseWord: word.portugueseWord,
  })
}

async function startGame() {
  phase.value = 'loading'
  errorMessage.value = ''
  resetGameState()

  try {
    const data = await fetchPracticeWords(selectedLimit.value)

    if (data.length < 4) {
      errorMessage.value = 'Cadastre pelo menos 4 palavras para jogar.'
      phase.value = 'error'
      return
    }

    words.value = data
    visiblePairs.value = words.value.slice(0, Math.min(maxVisible, words.value.length))
    syncPortugueseColumn()
    phase.value = 'playing'
  } catch (error) {
    errorMessage.value = getApiErrorMessage(
      error,
      'Não foi possível carregar as palavras. Tente novamente.',
    )
    phase.value = 'error'
  }
}

function speakEnglish(text) {
  if (!text) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  window.speechSynthesis.speak(utterance)
}

function isMatched(word) {
  return matchedIds.value.includes(word.id)
}

function selectEnglish(word) {
  if (isLocked.value || isMatched(word)) return

  if (selectedEnglish.value?.id === word.id) {
    selectedEnglish.value = null
    return
  }

  selectedEnglish.value = word
  checkMatch()
}

function selectPortuguese(word) {
  if (isLocked.value || isMatched(word)) return

  if (selectedPortuguese.value?.id === word.id) {
    selectedPortuguese.value = null
    return
  }

  selectedPortuguese.value = word
  checkMatch()
}

function checkMatch() {
  if (!selectedEnglish.value || !selectedPortuguese.value) return

  isLocked.value = true

  if (selectedEnglish.value.id === selectedPortuguese.value.id) {
    feedback.value = 'correct'
    matchedIds.value.push(selectedEnglish.value.id)
    recordAnswer(selectedEnglish.value.id, true)

    const matchedId = selectedEnglish.value.id

    setTimeout(() => {
      if (matchedIds.value.length === words.value.length) {
        phase.value = 'finished'
        return
      }

      replaceMatchedPair(matchedId)
      selectedEnglish.value = null
      selectedPortuguese.value = null
      feedback.value = null
      isLocked.value = false
    }, 500)
  } else {
    feedback.value = 'wrong'
    wrongAttempts.value++
    addWrongWord(selectedEnglish.value)
    recordAnswer(selectedEnglish.value.id, false)

    setTimeout(() => {
      selectedEnglish.value = null
      selectedPortuguese.value = null
      feedback.value = null
      isLocked.value = false
    }, 700)
  }
}

function replaceMatchedPair(id) {
  visiblePairs.value = visiblePairs.value.filter((word) => word.id !== id)

  const nextWord = words.value.find((word) => {
    const alreadyVisible = visiblePairs.value.some((item) => item.id === word.id)
    const alreadyMatched = matchedIds.value.includes(word.id)
    return !alreadyVisible && !alreadyMatched
  })

  if (nextWord) {
    visiblePairs.value.push(nextWord)
  }

  syncPortugueseColumn()
}

function englishCardClass(word) {
  if (feedback.value === 'correct' && selectedEnglish.value?.id === word.id) {
    return 'card--correct'
  }
  if (feedback.value === 'wrong' && selectedEnglish.value?.id === word.id) {
    return 'card--wrong'
  }
  if (selectedEnglish.value?.id === word.id) return 'card--selected'
  return ''
}

function portugueseCardClass(word) {
  if (feedback.value === 'correct' && selectedPortuguese.value?.id === word.id) {
    return 'card--correct'
  }
  if (feedback.value === 'wrong' && selectedPortuguese.value?.id === word.id) {
    return 'card--wrong'
  }
  if (selectedPortuguese.value?.id === word.id) return 'card--selected'
  return ''
}

function backToSetup() {
  phase.value = 'setup'
  resetGameState()
}
</script>

<template>
  <div class="page">
    <div class="page-container page-container--medium animate-in">
      <header class="page-hero page-hero--center">
        <p class="eyebrow">WordLoop</p>
        <h1 class="page-title">Match Pairs</h1>
        <p class="page-subtitle">
          Selecione uma palavra em inglês e a tradução correta em português para formar o par.
        </p>
      </header>

      <div v-if="phase === 'setup'" class="match-card card card--padded">
        <div class="setup-block">
          <div class="setup-block__header">
            <span class="setup-block__icon" aria-hidden="true">🎯</span>
            <div>
              <p class="setup-block__label">Revisão inteligente</p>
              <p class="setup-block__hint">
                Palavras que você mais erra aparecem com prioridade no jogo.
              </p>
            </div>
          </div>

          <div class="wl-field">
            <label class="wl-label" for="pairs-limit">Quantidade de pares</label>
            <select id="pairs-limit" v-model="selectedLimit" class="wl-input setup-block__select">
              <option v-for="option in PAIR_OPTIONS" :key="option" :value="option">
                {{ option }} pares
              </option>
            </select>
          </div>

          <button type="button" class="btn btn--primary setup-block__start" @click="startGame">
            Iniciar revisão
          </button>
        </div>
      </div>

      <div v-else-if="phase === 'loading'" class="match-card card card--padded match-card--centered">
        <p class="status-text">Carregando palavras...</p>
      </div>

      <div v-else-if="phase === 'error'" class="match-card card card--padded match-card--centered">
        <div class="empty-state">
          <span class="empty-state__icon" aria-hidden="true">🔗</span>
          <p>{{ errorMessage }}</p>
          <div class="empty-actions">
            <RouterLink to="/dashboard" class="btn btn--primary">Ir para o dashboard</RouterLink>
            <button type="button" class="btn btn--secondary" @click="startGame">Tentar novamente</button>
          </div>
        </div>
      </div>

      <div v-else-if="phase === 'finished'" class="match-card card card--padded match-card--centered result-card">
        <span class="result-emoji" aria-hidden="true">🏆</span>
        <h2>Revisão concluída!</h2>
        <p class="result-text">Você combinou todos os {{ words.length }} pares.</p>

        <div class="result-stats">
          <div class="result-stat result-stat--ok">
            <span class="result-stat__value">{{ matchedIds.length }}</span>
            <span class="result-stat__label">Acertos</span>
          </div>
          <div class="result-stat result-stat--bad">
            <span class="result-stat__value">{{ wrongAttempts }}</span>
            <span class="result-stat__label">Erros</span>
          </div>
        </div>

        <div v-if="wrongWords.length" class="wrong-words">
          <h3 class="wrong-words__title">Palavras para revisar</h3>
          <ul class="wrong-words__list">
            <li v-for="word in wrongWords" :key="word.id">
              <strong>{{ word.englishWord }}</strong>
              <span class="wrong-words__arrow">→</span>
              <span>{{ word.portugueseWord }}</span>
            </li>
          </ul>
        </div>

        <p v-else class="result-perfect">Nenhum erro — excelente! 🎉</p>

        <div class="empty-actions">
          <button type="button" class="btn btn--primary" @click="startGame">Jogar novamente</button>
          <button type="button" class="btn btn--secondary" @click="backToSetup">Alterar quantidade</button>
          <RouterLink to="/dashboard" class="btn btn--secondary">Voltar ao dashboard</RouterLink>
        </div>
      </div>

      <div v-else-if="phase === 'playing'" class="match-card card card--padded match-card--game">
        <div class="game-top">
          <div
            class="progress-track progress-track--lg"
            role="progressbar"
            :aria-valuenow="progressPercent"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="progress-fill progress-fill--success"
              :style="{ width: `${progressPercent}%` }"
            />
          </div>
          <p class="pairs-instruction">Toque nos pares correspondentes</p>
          <p v-if="feedback === 'wrong'" class="game-hint game-hint--wrong">
            Par incorreto — tente outro
          </p>
          <p v-else-if="feedback === 'correct'" class="game-hint game-hint--ok">
            Par correto! 🎉
          </p>
          <p v-else class="game-hint game-hint--meta">{{ progressLabel }}</p>
        </div>

        <div class="game">
          <section class="column column--en" aria-label="Palavras em inglês">
            <h2 class="column-title">
              <span class="column-flag" aria-hidden="true">🇺🇸</span>
              Inglês
            </h2>
            <div class="column__cards">
              <button
                v-for="word in visiblePairs"
                :key="`en-${word.id}`"
                type="button"
                class="pair-card"
                :class="englishCardClass(word)"
                :disabled="isLocked"
                @click="selectEnglish(word)"
              >
                <span class="pair-card__text">{{ word.englishWord }}</span>
                <span
                  class="pair-card__speak"
                  title="Ouvir pronúncia"
                  @click.stop="speakEnglish(word.englishWord)"
                >
                  🔊
                </span>
              </button>
            </div>
          </section>

          <section class="column column--pt" aria-label="Traduções em português">
            <h2 class="column-title">
              <span class="column-flag" aria-hidden="true">🇧🇷</span>
              Português
            </h2>
            <div class="column__cards">
              <button
                v-for="word in portugueseColumn"
                :key="`pt-${word.id}`"
                type="button"
                class="pair-card"
                :class="portugueseCardClass(word)"
                :disabled="isLocked"
                @click="selectPortuguese(word)"
              >
                <span class="pair-card__text">{{ word.portugueseWord }}</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.match-card {
  margin-bottom: 1rem;
  border-radius: var(--wl-radius-xl);
}

.match-card--centered {
  text-align: center;
}

.setup-block__header {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
  margin-bottom: 1.25rem;
}

.setup-block__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  font-size: 1.35rem;
  background: var(--wl-accent-soft);
  border-radius: var(--wl-radius);
  flex-shrink: 0;
}

.setup-block__label {
  margin: 0 0 0.2rem;
  font-size: 0.95rem;
  font-weight: 700;
}

.setup-block__hint {
  margin: 0;
  font-size: 0.82rem;
  color: var(--wl-text-muted);
  line-height: 1.4;
}

.setup-block__select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2364748b' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.85rem center;
  padding-right: 2.25rem;
}

.setup-block__start {
  width: 100%;
  margin-top: 1rem;
  height: 48px;
}

.status-text,
.result-text {
  margin: 0;
  color: var(--wl-text-muted);
  line-height: 1.5;
}

.result-card h2 {
  margin: 0 0 0.5rem;
  font-size: 1.5rem;
  font-weight: 800;
}

.result-emoji {
  font-size: 2.75rem;
  line-height: 1;
  display: block;
  margin-bottom: 0.5rem;
}

.result-stats {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin: 1rem 0;
}

.result-stat {
  min-width: 5.5rem;
  padding: 0.65rem 0.85rem;
  border-radius: var(--wl-radius);
  border: 1px solid var(--wl-border);
}

.result-stat--ok {
  background: var(--wl-success-soft);
}

.result-stat--bad {
  background: var(--wl-danger-soft);
}

.result-stat__value {
  display: block;
  font-size: 1.35rem;
  font-weight: 800;
  line-height: 1.1;
}

.result-stat__label {
  display: block;
  margin-top: 0.15rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--wl-text-muted);
}

.result-perfect {
  margin: 0 0 1rem;
  color: var(--wl-secondary);
  font-weight: 600;
}

.wrong-words {
  width: 100%;
  margin-bottom: 1.25rem;
  padding: 1rem;
  text-align: left;
  background: var(--wl-bg);
  border: 1px solid var(--wl-border);
  border-radius: var(--wl-radius-lg);
}

.wrong-words__title {
  margin: 0 0 0.75rem;
  font-size: 0.9rem;
  font-weight: 700;
}

.wrong-words__list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.wrong-words__list li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.9rem;
  line-height: 1.4;
}

.wrong-words__list strong {
  color: var(--wl-primary);
}

.wrong-words__arrow {
  color: var(--wl-text-muted);
}

.game-top {
  margin-bottom: 1.25rem;
}

.game-top .progress-track {
  margin-bottom: 1rem;
}

.pairs-instruction {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--wl-text);
  letter-spacing: -0.01em;
}

.game-hint {
  margin: 0.35rem 0 0;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--wl-text-muted);
  transition: color 0.2s ease;
}

.game-hint--meta {
  font-weight: 600;
}

.game-hint--wrong {
  color: var(--wl-danger);
  font-weight: 600;
}

.game-hint--ok {
  color: var(--wl-secondary);
  font-weight: 600;
}

.game {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem 1.25rem;
  align-items: start;
}

.column {
  min-width: 0;
}

.column-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  margin: 0 0 0.65rem;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--wl-text-muted);
}

.column-flag {
  font-size: 0.95rem;
  line-height: 1;
}

.column__cards {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.pair-card {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  height: 56px;
  min-height: 56px;
  max-height: 56px;
  margin: 0;
  padding: 0 2rem 0 0.75rem;
  font-family: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  color: var(--wl-text);
  background: var(--wl-surface);
  border: 2px solid var(--wl-border);
  border-radius: var(--wl-radius-lg);
  cursor: pointer;
  box-shadow: var(--wl-shadow-sm);
  transition:
    background var(--wl-transition),
    border-color var(--wl-transition),
    box-shadow var(--wl-transition),
    color var(--wl-transition);
}

.column--pt .pair-card {
  padding: 0 0.65rem;
}

.pair-card__text {
  display: block;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.column--en .pair-card__text {
  padding-right: 0.25rem;
}

.pair-card__speak {
  position: absolute;
  top: 50%;
  right: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  font-size: 0.8rem;
  line-height: 1;
  border-radius: 8px;
  transform: translateY(-50%);
  opacity: 0.65;
  transition:
    opacity var(--wl-transition),
    background var(--wl-transition);
}

.pair-card__speak:hover {
  opacity: 1;
  background: var(--wl-primary-soft);
}

.pair-card:hover:not(:disabled) {
  border-color: var(--wl-primary);
  background: var(--wl-primary-soft);
  box-shadow: var(--wl-shadow);
}

.pair-card:active:not(:disabled) {
  transform: scale(0.98);
}

.pair-card:disabled {
  cursor: default;
}

.card--selected {
  border-color: var(--wl-primary);
  background: var(--wl-primary-soft);
  box-shadow: 0 0 0 3px var(--wl-primary-ring);
}

.card--correct {
  border-color: var(--wl-secondary);
  background: var(--wl-success-soft);
  color: #166534;
  animation: match-pop 0.35s ease;
}

.card--wrong {
  border-color: var(--wl-danger);
  background: var(--wl-danger-soft);
  color: #991b1b;
  animation: match-shake 0.4s ease;
}

@keyframes match-pop {
  0% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.02);
  }

  100% {
    transform: scale(1);
  }
}

@keyframes match-shake {
  0%,
  100% {
    transform: translateX(0);
  }

  25% {
    transform: translateX(-4px);
  }

  75% {
    transform: translateX(4px);
  }
}

@media (max-width: 768px) {
  .page-hero .page-subtitle {
    display: none;
  }

  .match-card--game {
    padding: 1rem 0.85rem;
  }

  .pairs-instruction {
    font-size: 0.95rem;
  }

  .game {
    gap: 0.5rem 0.65rem;
  }

  .column-title {
    margin-bottom: 0.5rem;
    font-size: 0.68rem;
  }

  .column__cards {
    gap: 0.5rem;
  }

  .pair-card {
    height: 50px;
    min-height: 50px;
    max-height: 50px;
    padding: 0 1.65rem 0 0.45rem;
    font-size: 0.8rem;
    border-radius: var(--wl-radius);
  }

  .column--pt .pair-card {
    padding: 0 0.45rem;
  }

  .pair-card__speak {
    right: 4px;
    width: 1.5rem;
    height: 1.5rem;
    font-size: 0.72rem;
  }
}

@media (max-width: 400px) {
  .game {
    gap: 0.4rem 0.5rem;
  }

  .pair-card {
    height: 46px;
    min-height: 46px;
    max-height: 46px;
    font-size: 0.75rem;
  }

  .column-title {
    font-size: 0.62rem;
  }

  .column-flag {
    font-size: 0.85rem;
  }
}

@media (min-width: 769px) {
  .pairs-instruction {
    font-size: 0.95rem;
  }
}
</style>
