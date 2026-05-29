<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'

import api from '../services/api'

const router = useRouter()

const email = ref('')
const password = ref('')
const showPassword = ref(false)

async function handleLogin() {
  try {
    const response = await api.post('/login', {
      email: email.value,
      password: password.value
    })

    const token = response.data.token

    localStorage.setItem('token', token)

    router.push('/dashboard')
  } catch (error) {
    alert('Email ou senha inválidos')
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-layout animate-in">
      <aside class="auth-visual" aria-hidden="true">
        <div class="auth-visual__badge">WordLoop</div>
        <h2 class="auth-visual__title">Aprenda inglês de forma inteligente</h2>
        <p class="auth-visual__text">
          Vocabulário, quiz e jogos em um só lugar.
        </p>
        <div class="auth-visual__cards">
          <div class="auth-visual__card">
            <span>📚</span>
            <span>Vocabulário</span>
          </div>
          <div class="auth-visual__card">
            <span>🎯</span>
            <span>Metas diárias</span>
          </div>
          <div class="auth-visual__card">
            <span>🔥</span>
            <span>Sequência</span>
          </div>
        </div>
      </aside>

      <div class="auth-card card">
        <div class="auth-card__header">
          <div class="auth-card__logo">
            <span class="auth-card__logo-icon" aria-hidden="true">
              <img src="/logo.png" alt="" class="auth-card__logo-img" />
            </span>
            <span>WordLoop</span>
          </div>
          <h1>Bem-vindo de volta</h1>
          <p>Entre na sua conta para continuar aprendendo.</p>
        </div>

        <form class="auth-form" @submit.prevent="handleLogin">
          <div class="wl-field">
            <label class="wl-label" for="login-email">Email</label>
            <input
              id="login-email"
              v-model="email"
              class="wl-input"
              type="email"
              placeholder="seu@email.com"
              required
              autocomplete="email"
            />
          </div>

          <div class="wl-field">
            <label class="wl-label" for="login-password">Senha</label>
            <div class="password-input-wrap">
              <input
                id="login-password"
                v-model="password"
                class="wl-input password-input-wrap__input"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                required
                autocomplete="current-password"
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

          <button type="submit" class="btn btn--primary auth-form__submit">
            Entrar
          </button>
        </form>

        <p class="auth-footer">
          Não possui conta?
          <RouterLink to="/register">Criar conta</RouterLink>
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
    radial-gradient(ellipse 80% 50% at 20% 20%, rgba(91, 95, 239, 0.08), transparent),
    radial-gradient(ellipse 60% 40% at 80% 80%, rgba(34, 197, 94, 0.06), transparent),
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
  color: var(--wl-primary);
  background: var(--wl-primary-soft);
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
  margin: 0 0 1.5rem;
  max-width: 22rem;
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--wl-text-muted);
}

.auth-visual__cards {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.auth-visual__card {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.9rem;
  font-size: 0.85rem;
  font-weight: 600;
  background: var(--wl-surface);
  border: 1px solid var(--wl-border);
  border-radius: var(--wl-radius);
  box-shadow: var(--wl-shadow-sm);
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

  .auth-visual__text {
    margin-left: auto;
    margin-right: auto;
  }

  .auth-visual__cards {
    justify-content: center;
  }

  .auth-card {
    padding: 1.75rem 1.35rem 1.5rem;
  }
}
</style>
