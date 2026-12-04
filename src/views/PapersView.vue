<template>
  <v-container fluid class="pa-4 pa-md-6">
    <div class="cb-kicker">Meta-analyses</div>
    <h1 class="cb-display text-h4 mb-1">The 26 meta-analyses</h1>
    <p class="text-body-2 mb-4" style="max-width: 820px">Selected by Schmidt et al. (2021). <b>Row-level</b>: individual comparisons are in CharBase. <b>Study list / subgroups</b>: the supplement gives primary studies and/or moderator effects. <b>Summary only</b>: only grand-mean effects are available.</p>
    <div class="d-flex flex-wrap ga-3 mb-3">
      <v-select v-model="cat" :items="catItems" label="Category" clearable style="max-width: 340px" />
      <v-text-field v-model="q" label="Search title or author" prepend-inner-icon="mdi-magnify" clearable style="max-width: 340px" />
    </div>
    <div v-if="data.loaded" class="cb-box">
      <v-data-table :headers="headers" :items="items" :items-per-page="-1" density="comfortable" hide-default-footer hover @click:row="(_, { item }) => $router.push(`/meta-analyses/${item.paper_id}`)">
        <template #item.label="{ item }"><div class="py-2"><div class="font-weight-bold">{{ item.label }}</div><div class="text-caption" style="max-width: 560px">{{ item.title }}</div></div></template>
        <template #item.data_status="{ value }"><v-chip size="small" :color="statusColor[value]" variant="flat">{{ statusLabel[value] }}</v-chip></template>
        <template #item.doi="{ value }"><a class="cb-link cb-mono text-caption" :href="`https://doi.org/${value}`" target="_blank" rel="noopener" @click.stop>{{ value }}</a></template>
      </v-data-table>
    </div>
  </v-container>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useData } from '@/composables/useData'
const data = useData(); const route = useRoute()
const cat = ref(route.query.category || null); const q = ref('')
const statusLabel = { row_level: 'Row-level', study_list_or_subgroups: 'Study list / subgroups', summary_only: 'Summary only' }
const statusColor = { row_level: 'primary', study_list_or_subgroups: 'secondary', summary_only: undefined }
const catItems = computed(() => data.loaded ? data.meta.categories.map((c) => ({ title: c.short_name, value: c.category_id })) : [])
const headers = [
  { key: 'label', title: 'Meta-analysis' }, { key: 'cats', title: 'Category' }, { key: 'data_status', title: 'Data' },
  { key: 'n_observations', title: 'Comparisons', align: 'end' }, { key: 'n_primary_studies_linked', title: 'Studies', align: 'end' },
  { key: 'n_subgroup_effects', title: 'Subgroups', align: 'end' }, { key: 'doi', title: 'DOI' },
]
const items = computed(() => {
  if (!data.loaded) return []
  const s = (q.value || '').toLowerCase()
  return data.meta.papers
    .filter((p) => !cat.value || (p.categories || '').includes(cat.value))
    .filter((p) => !s || `${p.title} ${p.first_author} ${p.journal}`.toLowerCase().includes(s))
    .map((p) => ({ ...p, label: `${p.first_author} et al. (${p.year}) · ${p.journal}`, cats: (p.categories || '').split(';').map((c) => data.meta.categoryIndex[c]?.short_name).join(', ') }))
})
</script>