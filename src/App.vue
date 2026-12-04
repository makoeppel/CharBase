<template>
  <v-app>
    <v-app-bar flat height="68" color="background" class="cb-bar">
      <router-link to="/" class="d-flex align-center text-decoration-none ml-4">
        <span class="cb-logo cb-display">CB</span>
        <span class="cb-display text-h6 ml-3">CharBase</span>
      </router-link>
      <span class="cb-kicker ml-3 d-none d-md-inline">biochar · meta-analysis data</span>
      <v-spacer />
      <div class="d-none d-md-flex">
        <v-btn v-for="n in nav" :key="n.to" :to="n.to" variant="text" class="text-none font-weight-bold">{{ n.label }}</v-btn>
      </div>
      <v-btn icon variant="text" :title="dark ? 'Light mode' : 'Dark mode'" @click="toggleTheme">
        <v-icon>{{ dark ? 'mdi-white-balance-sunny' : 'mdi-weather-night' }}</v-icon>
      </v-btn>
      <v-app-bar-nav-icon class="d-md-none" @click="drawer = !drawer" />
    </v-app-bar>
    <v-navigation-drawer v-model="drawer" temporary location="right">
      <v-list nav>
        <v-list-item v-for="n in nav" :key="n.to" :to="n.to" :title="n.label" :prepend-icon="n.icon" />
      </v-list>
    </v-navigation-drawer>
    <v-main>
      <div v-if="data.error" class="pa-8"><v-alert type="error" :text="`Could not load data: ${data.error}`" /></div>
      <router-view v-else />
    </v-main>
    <v-footer class="cb-footer px-6 py-5 d-block">
      <div class="d-flex flex-wrap align-center ga-4">
        <span class="cb-display">CharBase</span>
        <span class="text-body-2">Compiled from the 26 meta-analyses reviewed in
          <a class="cb-link" href="https://doi.org/10.1111/gcbb.12889" target="_blank" rel="noopener">Schmidt et al. (2021)</a>.
          Always cite the original meta-analysis and primary studies.</span>
        <v-spacer />
        <a class="cb-link text-body-2" href="https://aira-holding.de" target="_blank" rel="noopener">AIRA Holding</a>
        <router-link class="cb-link text-body-2" to="/about">About, licences &amp; downloads</router-link>
      </div>
    </v-footer>
  </v-app>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useTheme } from 'vuetify'
import { useData } from '@/composables/useData'

const data = useData()
const drawer = ref(false)
const theme = useTheme()
const dark = computed(() => theme.global.current.value.dark)
const stored = localStorage.getItem('cb-theme'); if (stored) theme.global.name.value = stored
function toggleTheme() { theme.global.name.value = dark.value ? 'light' : 'dark'; localStorage.setItem('cb-theme', theme.global.name.value) }
const nav = [
  { to: '/explore', label: 'Explore', icon: 'mdi-table-search' },
  { to: '/map', label: 'Map', icon: 'mdi-map-marker-radius' },
  { to: '/meta-analyses', label: 'Meta-analyses', icon: 'mdi-book-open-variant' },
  { to: '/studies', label: 'Studies', icon: 'mdi-file-document-multiple' },
  { to: '/predict', label: 'Predict', icon: 'mdi-chart-bell-curve' },
  { to: '/about', label: 'About & data', icon: 'mdi-information-outline' },
]
</script>

<style>
.cb-bar { border-bottom: 2px solid rgb(var(--v-theme-on-background)) !important; }
.cb-logo { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; background: var(--cb-rose); color: var(--cb-ink); border: 2px solid rgb(var(--v-theme-on-background)); font-size: 16px; }
.cb-footer { border-top: 2px solid rgb(var(--v-theme-on-background)); background: rgb(var(--v-theme-background)) !important; }
</style>