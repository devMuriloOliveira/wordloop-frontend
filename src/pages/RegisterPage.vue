<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'

import api from '../services/api'

const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const showPasswordError = ref(false)

async function handleRegister() {
  showPasswordError.value = false

  if (password.value !== confirmPassword.value) {
    showPasswordError.value = true
    return
  }

  try {
    await api.post('/register', {
      name: name.value,
      email: email.value,
      password: password.value
    })

    alert('Conta criada com sucesso')

    router.push('/')
  } catch (error) {
    const message = error.response?.data?.error || 'Erro ao criar conta'
    alert(message)
  }
}

function onConfirmPasswordInput() {
  if (password.value === confirmPassword.value) {
    showPasswordError.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-layout animate-in">
      <aside class="auth-visual" aria-hidden="true">
        <div class="auth-visual__badge">Comece hoje</div>
        <h2 class="auth-visual__title">Construa seu vocabulário em inglês</h2>
        <p class="auth-visual__text">
          Cadastre-se gratuitamente e comece a aprender com metas, quiz e match pairs.
        </p>
        <ul class="auth-visual__list">
          <li>✓ Interface moderna e focada</li>
          <li>✓ Tradução e pronúncia integradas</li>
          <li>✓ Acompanhe seu progresso diário</li>
        </ul>
      </aside>

      <div class="auth-card card">
        <div class="auth-card__header">
          <div class="auth-card__logo">
            <span class="auth-card__logo-icon" aria-hidden="true">
              <img src="/logo.png" alt="" class="auth-card__logo-img" />
            </span>
            <span>WordLoop</span>
          </div>
          <h1>Criar conta</h1>
          <p>Preencha os dados abaixo para começar.</p>
        </div>

        <form class="auth-form" @submit.prevent="handleRegister">
          <div class="wl-field">
            <label class="wl-label" for="register-name">Nome</label>
            <input
              id="register-name"
              v-model="name"
              class="wl-input"
              type="text"
              placeholder="Seu nome"
              required
              autocomplete="name"
            />
          </div>

          <div class="wl-field">
            <label class="wl-label" for="register-email">Email</label>
            <input
              id="register-email"
              v-model="email"
              class="wl-input"
              type="email"
              placeholder="seu@email.com"
              required
              autocomplete="email"
            />
          </div>

          <div class="wl-field">
            <label class="wl-label" for="register-password">Senha</label>
            <div class="password-input-wrap">
              <input
                id="register-password"
                v-model="password"
                class="wl-input password-input-wrap__input"
                :class="{ 'wl-input--error': showPasswordError }"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                required
                autocomplete="new-password"
                @input="onConfirmPasswordInput"
              />
              <button
                type="button"
                class="password-toggle"
                :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
                :aria-pressed="showPassword"
                @click="showPassword = !showPassword"
              >
                <svg
                  v-if="showPassword"
                  class="password-toggle__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path
                    d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
                  />
                  <path d="M1 1l22 22" />
                  <path
                    d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"
                  />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                </svg>
                <svg
                  v-else
                  class="password-toggle__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <div class="wl-field">
            <label class="wl-label" for="register-password-confirm">Confirmar senha</label>
            <div class="password-input-wrap">
              <input
                id="register-password-confirm"
                v-model="confirmPassword"
                class="wl-input password-input-wrap__input"
                :class="{ 'wl-input--error': showPasswordError }"
                :type="showConfirmPassword ? 'text' : 'password'"
                placeholder="••••••••"
                required
                autocomplete="new-password"
                @input="onConfirmPasswordInput"
              />
              <button
                type="button"
                class="password-toggle"
                :aria-label="showConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'"
                :aria-pressed="showConfirmPassword"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                <svg
                  v-if="showConfirmPassword"
                  class="password-toggle__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path
                    d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
                  />
                  <path d="M1 1l22 22" />
                  <path
                    d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"
                  />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                </svg>
                <svg
                  v-else
                  class="password-toggle__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
            <p v-if="showPasswordError" class="field-error" role="alert">
              As senhas não coincidem. Verifique e tente novamente.
            </p>
          </div>

          <button type="submit" class="btn btn--primary auth-form__submit">
            Criar conta
          </button>
        </form>

        <p class="auth-footer">
          Já possui conta?
          <RouterLink to="/">Entrar</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.25rem;
  background:
    radial-gradient(ellipse 80% 50% at 80% 20%, rgba(91, 95, 239, 0.08), transparent),
    radial-gradient(ellipse 60% 40% at 10% 90%, rgba(245, 158, 11, 0.06), transparent),
    var(--wl-bg);
}

.auth-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2.5rem;
  width: 100%;
  max-width: 920px;
  align-items: center;
}

.auth-visual {
  padding: 1rem 0.5rem;
}

.auth-visual__badge {
  display: inline-block;
  margin-bottom: 1rem;
  padding: 0.35rem 0.75rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--wl-secondary);
  background: var(--wl-secondary-soft);
  border-radius: 999px;
}

.auth-visual__title {
  margin: 0 0 0.75rem;
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.03em;
}

.auth-visual__text {
  margin: 0 0 1.25rem;
  max-width: 22rem;
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--wl-text-muted);
}

.auth-visual__list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--wl-text-muted);
}

.auth-card {
  padding: 2rem 2rem 1.75rem;
  border-radius: var(--wl-radius-xl);
  box-shadow: var(--wl-shadow-lg);
}

.auth-card__header {
  margin-bottom: 1.5rem;
  text-align: center;
}

.auth-card__logo {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: 1rem;
  font-size: 1rem;
  font-weight: 800;
  color: var(--wl-primary);
}

.auth-card__logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  background: var(--wl-primary-soft);
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.auth-card__logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.auth-card__header h1 {
  margin: 0 0 0.35rem;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.auth-card__header p {
  margin: 0;
  font-size: 0.9rem;
  color: var(--wl-text-muted);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.password-input-wrap {
  position: relative;
}

.password-input-wrap__input {
  width: 100%;
  padding-right: 2.75rem;
}

.password-toggle {
  position: absolute;
  top: 50%;
  right: 0.65rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  color: var(--wl-text-muted);
  background: transparent;
  border: none;
  border-radius: var(--wl-radius-sm);
  cursor: pointer;
  transform: translateY(-50%);
  transition:
    color var(--wl-transition),
    background var(--wl-transition);
}

.password-toggle:hover {
  color: var(--wl-primary);
  background: var(--wl-primary-soft);
}

.password-toggle:focus-visible {
  outline: none;
  color: var(--wl-primary);
  box-shadow: 0 0 0 2px var(--wl-primary-ring);
}

.password-toggle__icon {
  width: 1.15rem;
  height: 1.15rem;
}

.wl-input--error {
  border-color: var(--wl-danger);
  background: var(--wl-danger-soft);
}

.wl-input--error:focus {
  border-color: var(--wl-danger);
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
}

.field-error {
  margin: 0.35rem 0 0;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--wl-danger);
}

.auth-form__submit {
  width: 100%;
  margin-top: 0.25rem;
  height: 48px;
}

.auth-footer {
  margin: 1.25rem 0 0;
  text-align: center;
  font-size: 0.9rem;
  color: var(--wl-text-muted);
}

.auth-footer a {
  font-weight: 600;
  text-decoration: none;
}

.auth-footer a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .auth-layout {
    grid-template-columns: 1fr;
    gap: 1.5rem;
    max-width: 420px;
  }

  .auth-visual {
    text-align: center;
    padding: 0;
  }

  .auth-visual__text,
  .auth-visual__list {
    margin-left: auto;
    margin-right: auto;
  }

  .auth-card {
    padding: 1.75rem 1.35rem 1.5rem;
  }
}
</style>
