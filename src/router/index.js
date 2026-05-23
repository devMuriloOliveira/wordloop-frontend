import { createRouter, createWebHistory } from 'vue-router'

import LoginPage from '../pages/LoginPage.vue'
import RegisterPage from '../pages/RegisterPage.vue'
import DashboardPage from '../pages/DashboardPage.vue'
import QuizPage from '../pages/QuizPage.vue'
import MatchPairsPage from '../pages/MatchPairsPage.vue'
import ProfilePage from '../pages/ProfilePage.vue'

const routes = [
  {
    path: '/',
    component: LoginPage
  },
  {
    path: '/register',
    component: RegisterPage
  },
  {
    path: '/dashboard',
    component: DashboardPage
  },
  {
    path: '/quiz',
    component: QuizPage
  },
  {
    path: '/match-pairs',
    component: MatchPairsPage
  },
  {
    path: '/profile',
    component: ProfilePage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router