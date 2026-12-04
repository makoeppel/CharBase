<template>
  <v-container fluid class="pa-4 pa-md-6">
    <div class="cb-kicker">Map</div>
    <h1 class="cb-display text-h4 mb-1">Where were the comparisons measured?</h1>
    <p class="text-body-2 mb-4">Only some source datasets report coordinates ({{ sites.length }} sites shown). Marker size scales with the number of comparisons; colour = category.</p>
    <div class="d-flex flex-wrap ga-2 mb-3">
      <v-chip v-for="c in cats" :key="c" :color="colors[c]" :variant="sel.includes(c) ? 'flat' : 'outlined'" class="font-weight-bold" @click="toggle(c)">{{ c }}</v-chip>
    </div>
    <SiteMap v-if="data.loaded" :sites="sites" :colors="colors" :height="600" />
  </v-container>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useData } from '@/composables/useData'
import SiteMap from '@/components/SiteMap.vue'
const data = useData()
const palette = ['#26285A', '#DA7C75', '#DEC593', '#4E7D5B', '#8E5572', '#CC5A1E', '#5B8FA8', '#7A6C5D', '#B4A0D0']
const cats = computed(() => data.loaded ? [...new Set(data.obs.filter((o) => o.latitude !== undefined).map((o) => o.category))] : [])
const colors = computed(() => Object.fromEntries((data.loaded ? data.meta.categories : []).map((c, i) => [c.short_name, palette[i % palette.length]])))
const sel = ref([])
const toggle = (c) => { sel.value = sel.value.includes(c) ? sel.value.filter((x) => x !== c) : [...sel.value, c] }
const sites = computed(() => {
  if (!data.loaded) return []
  const m = new Map()
  for (const o of data.obs) {
    if (o.latitude === undefined || o.longitude === undefined) continue
    if (sel.value.length && !sel.value.includes(o.category)) continue
    const k = `${o.latitude.toFixed(3)},${o.longitude.toFixed(3)}`
    const s = m.get(k) || { lat: o.latitude, lon: o.longitude, n: 0, country: o.country, category: o.category, outcomes: new Set(), papers: new Set() }
    s.n++; s.outcomes.add(o.outcome_label); s.papers.add(o.meta_analysis); m.set(k, s)
  }
  return [...m.values()].map((s) => ({ ...s, outcomes: [...s.outcomes], papers: [...s.papers] }))
})
</script>