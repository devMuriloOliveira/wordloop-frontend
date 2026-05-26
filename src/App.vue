<script setup>
import { useRoute } from 'vue-router'

import Navbar from './components/Navbar.vue'
import ServerWakeUp from './components/ServerWakeUp.vue'

const route = useRoute()

const hideNavbarRoutes = ['/', '/register']
</script>

<template>
  <ServerWakeUp>
    <Navbar v-if="!hideNavbarRoutes.includes(route.path)" />
    <RouterView />
  </ServerWakeUp>
</template>