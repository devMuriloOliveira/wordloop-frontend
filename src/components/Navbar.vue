<script setup>
import { ref, watch } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const menuOpen = ref(false)

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/match-pairs', label: 'Match Pairs' },
  { to: '/profile', label: 'Perfil' }
]

function logout() {
  menuOpen.value = false
  localStorage.removeItem('token')
  router.push('/')
}

function closeMenu() {
  menuOpen.value = false
}

watch(() => route.path, () => {
  menuOpen.value = false
})
</script>

<template>
  <header class="navbar">
    <div class="navbar__inner">
      <RouterLink to="/dashboard" class="navbar__brand" @click="closeMenu">
        <span class="navbar__logo-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"
              fill="currentColor"
            />
          </svg>
        </span>
        <span class="navbar__logo-text">WordLoop</span>
      </RouterLink>

      <button
        type="button"
        class="navbar__toggle"
        :aria-expanded="menuOpen"
        aria-label="Abrir menu"
        @click="menuOpen = !menuOpen"
      >
        <span class="navbar__toggle-bar" :class="{ open: menuOpen }" />
        <span class="navbar__toggle-bar" :class="{ open: menuOpen }" />
        <span class="navbar__toggle-bar" :class="{ open: menuOpen }" />
      </button>

      <div
        v-if="menuOpen"
        class="navbar__backdrop"
        aria-hidden="true"
        @click="closeMenu"
      />

      <nav class="navbar__nav" :class="{ 'navbar__nav--open': menuOpen }">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="navbar__link"
          @click="closeMenu"
        >
          {{ link.label }}
        </RouterLink>

        <button type="button" class="navbar__logout btn btn--ghost btn--sm" @click="logout">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"
              fill="currentColor"
            />
          </svg>
          Sair
        </button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: var(--wl-navbar-h);
  background: var(--wl-surface);
  border-bottom: 1px solid var(--wl-border);
  box-shadow: var(--wl-shadow-sm);
}

.navbar__inner {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.navbar__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  text-decoration: none;
  color: var(--wl-text);
  transition: opacity var(--wl-transition);
}

.navbar__brand:hover {
  opacity: 0.85;
}

.navbar__logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  color: var(--wl-primary);
  background: var(--wl-primary-soft);
  border-radius: 10px;
}

.navbar__logo-text {
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.navbar__toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: var(--wl-radius-sm);
  cursor: pointer;
}

.navbar__toggle-bar {
  display: block;
  width: 20px;
  height: 2px;
  margin: 0 auto;
  background: var(--wl-text);
  border-radius: 2px;
  transition:
    transform var(--wl-transition),
    opacity var(--wl-transition);
}

.navbar__toggle-bar.open:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}

.navbar__toggle-bar.open:nth-child(2) {
  opacity: 0;
}

.navbar__toggle-bar.open:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

.navbar__nav {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.navbar__link {
  position: relative;
  padding: 0.5rem 0.85rem;
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  color: var(--wl-text-muted);
  border-radius: var(--wl-radius-sm);
  transition:
    color var(--wl-transition),
    background var(--wl-transition);
}

.navbar__link:hover {
  color: var(--wl-text);
  background: var(--wl-primary-soft);
}

.navbar__link.router-link-active {
  color: var(--wl-primary);
  font-weight: 600;
  background: var(--wl-primary-soft);
}

.navbar__logout {
  margin-left: 0.5rem;
}

.navbar__backdrop {
  display: none;
}

@media (max-width: 768px) {
  .navbar__inner {
    padding: 0 1rem;
  }

  .navbar__toggle {
    display: flex;
  }

  .navbar__nav {
    position: fixed;
    top: var(--wl-navbar-h);
    right: 0;
    z-index: 102;
    flex-direction: column;
    align-items: stretch;
    gap: 0.25rem;
    width: min(280px, 85vw);
    padding: 1rem;
    background: var(--wl-surface);
    border-left: 1px solid var(--wl-border);
    box-shadow: var(--wl-shadow-lg);
    transform: translateX(100%);
    transition: transform var(--wl-transition);
    pointer-events: none;
  }

  .navbar__nav--open {
    transform: translateX(0);
    pointer-events: auto;
  }

  .navbar__link {
    padding: 0.75rem 1rem;
    font-size: 1rem;
  }

  .navbar__logout {
    margin-left: 0;
    margin-top: 0.5rem;
    width: 100%;
    justify-content: center;
  }

  .navbar__backdrop {
    display: block;
    position: fixed;
    top: var(--wl-navbar-h);
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 101;
    background: rgba(15, 23, 42, 0.45);
  }

  .navbar__toggle {
    position: relative;
    z-index: 103;
  }
}
</style>
