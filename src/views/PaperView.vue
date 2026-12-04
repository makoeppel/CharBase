<template>
  <v-container fluid class="pa-4 pa-md-6" v-if="data.loaded && p">
    <router-link to="/meta-analyses" class="cb-link text-body-2">← all meta-analyses</router-link>
    <div class="cb-kicker mt-3">{{ cats }}</div>
    <h1 class="cb-display text-h5 text-md-h4 mb-1" style="max-width: 1000px">{{ p.title }}</h1>
    <div class="text-body-1 mb-2">{{ p.first_author }} et al. ({{ p.year }}) · <i>{{ p.journal }}</i> ·
      <a class="cb-link" :href="`https://doi.org/${p.doi}`" target="_blank" rel="noopener">doi:{{ p.doi }}</a></div>
    <div class="d-flex flex-wrap ga-2 mb-5">
      <v-chip color="primary" variant="flat">{{ { row_level: 'Row-level data', study_list_or_subgroups: 'Study list / subgroup effects', summary_only: 'Summary effects only' }[p.data_status] }}</v-chip>
      <v-chip variant="outlined">{{ p.n_observations.toLocaleString() }} comparisons</v-chip>
      <v-chip variant="outlined">{{ p.n_primary_studies_linked }} primary studies</v-chip>
      <v-chip variant="outlined">{{ p.n_subgroup_effects }} subgroup effects</v-chip>
      <v-btn v-if="p.n_observations" size="small" color="secondary" :to="{ path: '/explore', query: { paper: p.paper_id } }" prepend-icon="mdi-table-search">Explore its comparisons</v-btn>
    </div>
    <v-row>
      <v-col cols="12" lg="6">
        <div class="cb-box pa-4 h-100">
          <div class="cb-display text-h6">Grand-mean effects</div>
          <div class="text-caption mb-2">As reported in Schmidt et al. (2021), Table 1 (mean ± 95% CI).</div>
          <ForestPlot v-if="summaryRows.length" :rows="summaryRows" :xlabel="summaryAxis" />
          <div v-for="e in summary.filter((e) => e.comment)" :key="e.parameter" class="text-caption mt-1"><b>{{ e.parameter }}:</b> {{ e.comment }}</div>
        </div>
      </v-col>
      <v-col cols="12" lg="6" v-if="obsRows.length">
        <div class="cb-box pa-4 h-100">
          <div class="cb-display text-h6">Re-computed from the CharBase rows</div>
          <div class="text-caption mb-2">Random-effects (DerSimonian–Laird) mean per outcome where variances exist, else unweighted mean.</div>
          <ForestPlot :rows="obsRows" />
        </div>
      </v-col>
      <v-col cols="12" v-if="moderators.length">
        <div class="cb-box pa-4">
          <div class="d-flex flex-wrap align-center ga-3 mb-2">
            <div class="cb-display text-h6">Subgroup (moderator) effects</div>
            <v-select v-model="mod" :items="moderators" label="Table / moderator" style="max-width: 520px" />
          </div>
          <div class="text-caption mb-2">{{ modCaption }}</div>
          <ForestPlot :rows="modRows" :label-width="260" />
        </div>
      </v-col>
      <v-col cols="12" v-if="studies.length">
        <div class="cb-box pa-4">
          <div class="cb-display text-h6 mb-2">Primary studies ({{ studies.length }})</div>
          <v-text-field v-model="sq" label="Filter" prepend-inner-icon="mdi-magnify" style="max-width: 320px" class="mb-2" />
          <div class="d-flex flex-wrap ga-2">
            <v-chip v-for="s in studies.filter((s) => !sq || s.display_citation.toLowerCase().includes(sq.toLowerCase()))" :key="s.study_key" size="small" variant="outlined"
              :to="s.n_observations ? { path: '/explore', query: { paper: p.paper_id, q: s.study_key.split('_')[0] } } : undefined">
              {{ s.display_citation }}<v-icon v-if="s.n_meta_analyses > 1" end size="x-small" :title="`in ${s.n_meta_analyses} meta-analyses`">mdi-link-variant</v-icon>
            </v-chip>
          </div>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useData } from '@/composables/useData'
import { summarise } from '@/utils/stats'
import ForestPlot from '@/components/ForestPlot.vue'
const data = useData(); const route = useRoute()
const p = computed(() => data.loaded && data.meta.paperIndex[route.params.id])
const cats = computed(() => (p.value?.categories || '').split(';').map((c) => data.meta.categoryIndex[c]?.short_name).join(' · '))
const summary = computed(() => data.effects.summary.filter((e) => e.paper_id === p.value.paper_id))
const summaryAxis = computed(() => summary.value.every((e) => e.effect_metric === 'percent_change_RR') ? 'Change vs. control (%)' : `Effect (${[...new Set(summary.value.map((e) => e.effect_metric))].join(', ')})`)
const summaryRows = computed(() => summary.value.map((e) => ({ label: e.parameter, est: e.effect, lo: e.effect - e.ci95, hi: e.effect + e.ci95, n: e.n_comparisons })))
const obsRows = computed(() => {
  const by = {}; data.obs.filter((o) => o.paper_id === p.value.paper_id).forEach((o) => (by[o.outcome] ??= []).push(o))
  return Object.entries(by).map(([k, rows]) => { const s = summarise(rows)
    return { label: data.meta.outcomeIndex[k]?.label ?? k, est: s.rePct ?? s.unweightedPct, lo: s.reLo, hi: s.reHi, n: s.n } })
})
const subs = computed(() => data.effects.subgroups.filter((s) => s.paper_id === p.value.paper_id))
const moderators = computed(() => [...new Set(subs.value.map((s) => `${s.source_table} · ${s.moderator}`))])
const mod = ref(null)
const curMod = computed(() => mod.value && moderators.value.includes(mod.value) ? mod.value : moderators.value[0])
const modSel = computed(() => subs.value.filter((s) => `${s.source_table} · ${s.moderator}` === curMod.value))
const modRows = computed(() => modSel.value.map((s) => ({ label: s.subgroup, est: s.effect, lo: s.ci_low, hi: s.ci_high, n: s.n })))
const modCaption = computed(() => modSel.value[0]?.table_caption ?? '')
const sq = ref('')
const studies = computed(() => {
  const keys = new Set(data.studies.links.filter((l) => l.paper_id === p.value.paper_id).map((l) => l.study_key))
  return data.studies.studies.filter((s) => keys.has(s.study_key)).sort((a, b) => a.display_citation.localeCompare(b.display_citation))
})
</script>