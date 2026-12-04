<template>
  <v-container fluid class="pa-4 pa-md-6">
    <div class="cb-kicker">Primary studies</div>
    <h1 class="cb-display text-h4 mb-1">Which field and lab studies are behind the meta-analyses?</h1>
    <p class="text-body-2 mb-4" style="max-width: 860px">Studies are matched across meta-analyses by first-author surname and year.
      <v-icon size="small">mdi-alert-circle-outline</v-icon> marks keys with a very common surname and no DOI: these may merge different papers.</p>
    <div class="d-flex flex-wrap ga-3 mb-3">
      <v-text-field v-model="q" label="Search author / year" prepend-inner-icon="mdi-magnify" clearable style="max-width: 320px" />
      <v-autocomplete v-model="paper" :items="paperItems" label="Included in meta-analysis" clearable style="max-width: 360px" />
      <v-switch v-model="multi" color="accent" hide-details label="Only studies used by ≥2 meta-analyses" />
    </div>
    <div v-if="data.loaded" class="cb-box">
      <v-data-table :headers="headers" :items="items" :items-per-page="50" density="compact" class="cb-table">
        <template #item.display_citation="{ item }">
          <span class="font-weight-bold">{{ item.display_citation }}</span>
          <v-icon v-if="item.key_ambiguous" size="small" class="ml-1" title="Common surname without DOI: may merge different papers">mdi-alert-circle-outline</v-icon>
        </template>
        <template #item.meta="{ item }">
          <router-link v-for="m in item.meta_analyses.split(';')" :key="m" :to="`/meta-analyses/${m}`" class="mr-2 cb-link text-caption">{{ label(m) }}</router-link>
        </template>
        <template #item.doi="{ value }"><a v-if="value" class="cb-link cb-mono text-caption" :href="`https://doi.org/${value}`" target="_blank" rel="noopener">{{ value }}</a></template>
        <template #item.n_observations="{ item }">
          <router-link v-if="item.n_observations" class="cb-link cb-mono" :to="{ path: '/explore', query: { q: item.study_key.split('_')[0] + ' ' } }">{{ item.n_observations }}</router-link><span v-else>0</span>
        </template>
      </v-data-table>
    </div>
  </v-container>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useData } from '@/composables/useData'
const data = useData()
const q = ref(''); const paper = ref(null); const multi = ref(false)
const label = (pid) => { const p = data.meta.paperIndex[pid]; return p ? `${p.first_author} ${p.year}` : pid }
const paperItems = computed(() => data.loaded ? data.meta.papers.map((p) => ({ title: `${p.first_author} et al. ${p.year}`, value: p.paper_id })) : [])
const headers = [
  { key: 'display_citation', title: 'Study' }, { key: 'year', title: 'Year' }, { key: 'meta', title: 'Meta-analyses', sortable: false },
  { key: 'n_meta_analyses', title: '#MA', align: 'end' }, { key: 'n_observations', title: 'Comparisons', align: 'end' }, { key: 'doi', title: 'DOI' },
]
const items = computed(() => {
  if (!data.loaded) return []
  const s = (q.value || '').toLowerCase()
  return data.studies.studies
    .filter((x) => !s || `${x.display_citation} ${x.study_key}`.toLowerCase().includes(s))
    .filter((x) => !paper.value || x.meta_analyses.split(';').includes(paper.value))
    .filter((x) => !multi.value || x.n_meta_analyses > 1)
})
</script>