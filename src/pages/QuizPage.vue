<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'

import api from '../services/api'
import { getApiErrorMessage } from '../services/practiceWords'

const QUESTION_OPTIONS = [10, 20, 30]

const phase = ref('setup')
const questionLimit = ref(10)
const questions = ref([])
const currentIndex = ref(0)
const selectedAnswer = ref('')
const score = ref(0)
const wrongAnswers = ref([])
const errorMessage = ref('')
const isLocked = ref(false)

const currentQuestion = computed(() => questions.value[currentIndex.value])

const progressPercent = computed(() => {
  if (!questions.value.length) return 0
  return Math.round(((currentIndex.value + 1) / questions.value.length) * 100)
})

const scorePercent = computed(() => {
  if (!questions.value.length) return 0
  return Math.round((score.value / questions.value.length) * 100)
})

const resultMessage = computed(() => {
  if (scorePercent.value === 100) return 'Perfeito! Você mandou muito bem.'
  if (scorePercent.value >= 70) return 'Ótimo resultado! Continue praticando.'
  if (scorePercent.value >= 40) return 'Bom começo. Revise as palavras e tente de novo.'
  return 'Não desanime — refaça o quiz para fixar o vocabulário.'
})

async function recordAnswer(wordId, isCorrect) {
  try {
    await api.post('/quiz/answer', { wordId, isCorrect })
  } catch {
    // não bloqueia o fluxo do quiz se o registro falhar
  }
}

async function startQuiz() {
  phase.value = 'loading'
  errorMessage.value = ''

  try {
    const response = await api.get('/quiz', {
      params: { limit: questionLimit.value },
    })

    questions.value = response.data
    currentIndex.value = 0
    selectedAnswer.value = ''
    score.value = 0
    wrongAnswers.value = []
    isLocked.value = false
    phase.value = 'playing'
  } catch (error) {
    questions.value = []
    errorMessage.value = getApiErrorMessage(
      error,
      'Não foi possível carregar o quiz. Tente novamente.',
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

function optionClass(option) {
  if (!isLocked.value) return ''

  const correct = currentQuestion.value?.correctAnswer
  if (option === correct) return 'option--correct'
  if (option === selectedAnswer.value && option !== correct) return 'option--wrong'
  return 'option--muted'
}

function answerQuestion(option) {
  if (isLocked.value || !currentQuestion.value) return

  selectedAnswer.value = option
  isLocked.value = true

  const isCorrect = option === currentQuestion.value.correctAnswer
  if (isCorrect) {
    score.value++
  } else {
    wrongAnswers.value.push({
      englishWord: currentQuestion.value.englishWord,
      correctAnswer: currentQuestion.value.correctAnswer,
      selectedAnswer: option,
    })
  }

  recordAnswer(currentQuestion.value.id, isCorrect)

  setTimeout(() => {
    selectedAnswer.value = ''
    isLocked.value = false

    if (currentIndex.value + 1 < questions.value.length) {
      currentIndex.value++
    } else {
      phase.value = 'finished'
    }
  }, 900)
}

function backToSetup() {
  phase.value = 'setup'
  questions.value = []
  wrongAnswers.value = []
  score.value = 0
}
</script>

<template>
  <div class="page">
    <div class="page-container page-container--narrow animate-in">
      <header class="page-hero page-hero--center">
        <p class="eyebrow">WordLoop</p>
        <h1 class="page-title">Quiz de vocabulário</h1>
        <p class="page-subtitle">
          Escolha a tradução correta em português para cada palavra em inglês.
        </p>
      </header>

      <div v-if="phase === 'setup'" class="quiz-card card card--padded">
        <div class="setup-block">
          <div class="setup-block__header">
            <span class="setup-block__icon" aria-hidden="true">🎯</span>
            <div>
              <p class="setup-block__label">Revisão inteligente</p>
              <p class="setup-block__hint">
                Palavras que você mais erra aparecem com prioridade no quiz.
              </p>
            </div>
          </div>

          <div class="wl-field">
            <label class="wl-label" for="quiz-limit">Quantidade de perguntas</label>
            <select id="quiz-limit" v-model="questionLimit" class="wl-input setup-block__select">
              <option v-for="option in QUESTION_OPTIONS" :key="option" :value="option">
                {{ option }} perguntas
              </option>
            </select>
          </div>

          <button type="button" class="btn btn--primary setup-block__start" @click="startQuiz">
            Iniciar quiz
          </button>
        </div>
      </div>

      <div v-else-if="phase === 'loading'" class="quiz-card card card--padded quiz-card--centered">
        <div class="quiz-loading">
          <span class="quiz-loading__dot" />
          <span class="quiz-loading__dot" />
          <span class="quiz-loading__dot" />
        </div>
        <p class="status-text">Carregando perguntas...</p>
      </div>

      <div v-else-if="phase === 'error'" class="quiz-card card card--padded quiz-card--centered">
        <div class="empty-state">
          <span class="empty-state__icon" aria-hidden="true">📖</span>
          <p>{{ errorMessage }}</p>
          <div class="empty-actions">
            <RouterLink to="/dashboard" class="btn btn--primary">Ir para o dashboard</RouterLink>
            <button type="button" class="btn btn--secondary" @click="startQuiz">Tentar novamente</button>
          </div>
        </div>
      </div>

      <div v-else-if="phase === 'playing'" class="quiz-card card card--padded">
        <div class="quiz-meta">
          <span class="quiz-meta__badge">Pergunta {{ currentIndex + 1 }}/{{ questions.length }}</span>
          <span class="quiz-meta__score">✓ {{ score }} acertos</span>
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

        <div class="question-block">
          <p class="question-label">Traduza:</p>
          <h2 class="question-word">{{ currentQuestion.englishWord }}</h2>
          <button
            type="button"
            class="btn btn--secondary btn--sm"
            @click="speakEnglish(currentQuestion.englishWord)"
          >
            🔊 Ouvir pronúncia
          </button>
        </div>

        <div class="options">
          <button
            v-for="(option, index) in currentQuestion.options"
            :key="`${currentIndex}-${index}-${option}`"
            type="button"
            class="option-btn"
            :class="optionClass(option)"
            :disabled="isLocked"
            @click="answerQuestion(option)"
          >
            <span class="option-btn__letter">{{ String.fromCharCode(65 + index) }}</span>
            <span class="option-btn__text">{{ option }}</span>
          </button>
        </div>
      </div>

      <div v-else-if="phase === 'finished'" class="quiz-card card card--padded quiz-card--centered result-card">
        <span class="result-emoji" aria-hidden="true">🎉</span>
        <h2>Quiz finalizado!</h2>
        <p class="result-score">
          Você acertou <strong>{{ score }}</strong> de <strong>{{ questions.length }}</strong>
          ({{ scorePercent }}%)
        </p>

        <div class="result-stats">
          <div class="result-stat result-stat--ok">
            <span class="result-stat__value">{{ score }}</span>
            <span class="result-stat__label">Acertos</span>
          </div>
          <div class="result-stat result-stat--bad">
            <span class="result-stat__value">{{ wrongAnswers.length }}</span>
            <span class="result-stat__label">Erros</span>
          </div>
        </div>

        <div class="result-ring" :style="{ '--pct': scorePercent }">
          <svg viewBox="0 0 36 36" class="result-ring__svg">
            <path
              class="result-ring__bg"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              class="result-ring__fill"
              :stroke-dasharray="`${scorePercent}, 100`"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <span class="result-ring__label">{{ scorePercent }}%</span>
        </div>

        <p class="result-message">{{ resultMessage }}</p>

        <div v-if="wrongAnswers.length" class="wrong-words">
          <h3 class="wrong-words__title">Palavras para revisar</h3>
          <ul class="wrong-words__list">
            <li v-for="(item, index) in wrongAnswers" :key="`${item.englishWord}-${index}`">
              <strong>{{ item.englishWord }}</strong>
              <span class="wrong-words__arrow">→</span>
              <span>{{ item.correctAnswer }}</span>
              <small>Você respondeu: {{ item.selectedAnswer }}</small>
            </li>
          </ul>
        </div>

        <div class="empty-actions">
          <button type="button" class="btn btn--primary" @click="startQuiz">Refazer quiz</button>
          <button type="button" class="btn btn--secondary" @click="backToSetup">Alterar quantidade</button>
          <RouterLink to="/dashboard" class="btn btn--secondary">Voltar ao dashboard</RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.quiz-card {
  border-radius: var(--wl-radius-xl);
}

.quiz-card--centered {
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

.quiz-loading {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-bottom: 0.75rem;
}

.quiz-loading__dot {
  width: 8px;
  height: 8px;
  background: var(--wl-primary);
  border-radius: 50%;
  animation: quiz-bounce 1s ease-in-out infinite;
}

.quiz-loading__dot:nth-child(2) {
  animation-delay: 0.15s;
}

.quiz-loading__dot:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes quiz-bounce {
  0%,
  80%,
  100% {
    transform: scale(0.6);
    opacity: 0.5;
  }

  40% {
    transform: scale(1);
    opacity: 1;
  }
}

.status-text {
  margin: 0;
  color: var(--wl-text-muted);
  font-size: 0.95rem;
}

.quiz-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.85rem;
}

.quiz-meta__badge {
  padding: 0.3rem 0.65rem;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--wl-primary);
  background: var(--wl-primary-soft);
  border-radius: 999px;
}

.quiz-meta__score {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--wl-secondary);
}

.progress-track {
  margin-bottom: 1.5rem;
}

.question-block {
  margin-bottom: 1.5rem;
  text-align: center;
}

.question-label {
  margin: 0 0 0.5rem;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--wl-text-muted);
}

.question-word {
  margin: 0 0 0.75rem;
  font-size: clamp(1.85rem, 6vw, 2.5rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--wl-primary);
}

.options {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.option-btn {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-height: 54px;
  padding: 0.85rem 1rem;
  font-size: 1rem;
  font-family: inherit;
  font-weight: 500;
  text-align: left;
  color: var(--wl-text);
  background: var(--wl-bg);
  border: 2px solid var(--wl-border);
  border-radius: var(--wl-radius-lg);
  cursor: pointer;
  transition:
    background var(--wl-transition),
    border-color var(--wl-transition),
    transform 0.12s ease,
    box-shadow var(--wl-transition);
}

.option-btn:hover:not(:disabled) {
  border-color: var(--wl-primary);
  background: var(--wl-primary-soft);
  transform: translateY(-1px);
  box-shadow: var(--wl-shadow-sm);
}

.option-btn:active:not(:disabled) {
  transform: scale(0.99);
}

.option-btn:disabled {
  cursor: default;
}

.option-btn__letter {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--wl-primary);
  background: var(--wl-surface);
  border: 1px solid var(--wl-border);
  border-radius: 8px;
  flex-shrink: 0;
}

.option-btn__text {
  flex: 1;
}

.option--correct {
  border-color: var(--wl-secondary);
  background: var(--wl-success-soft);
  color: #166534;
  animation: option-pop 0.35s ease;
}

.option--correct .option-btn__letter {
  background: var(--wl-secondary);
  color: #fff;
  border-color: var(--wl-secondary);
}

.option--wrong {
  border-color: var(--wl-danger);
  background: var(--wl-danger-soft);
  color: #991b1b;
  animation: option-shake 0.4s ease;
}

.option--wrong .option-btn__letter {
  background: var(--wl-danger);
  color: #fff;
  border-color: var(--wl-danger);
}

.option--muted {
  opacity: 0.5;
}

@keyframes option-pop {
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

@keyframes option-shake {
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

.result-score {
  margin: 0 0 1rem;
  font-size: 1.05rem;
}

.result-score strong {
  color: var(--wl-primary);
}

.result-stats {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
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

.result-ring {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto 1rem;
}

.result-ring__svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.result-ring__bg {
  fill: none;
  stroke: #e8edf4;
  stroke-width: 3;
}

.result-ring__fill {
  fill: none;
  stroke: var(--wl-primary);
  stroke-width: 3;
  stroke-linecap: round;
  transition: stroke-dasharray 0.6s ease;
}

.result-ring__label {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--wl-primary);
}

.result-message {
  margin: 0 0 1rem;
  color: var(--wl-text-muted);
  line-height: 1.5;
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

.wrong-words__list small {
  width: 100%;
  font-size: 0.78rem;
  color: var(--wl-danger);
}
</style>
