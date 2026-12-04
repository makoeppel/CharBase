<template>
  <v-container fluid class="pa-4 pa-md-6">
    <div class="d-flex flex-wrap align-end ga-3 mb-4">
      <div>
        <div class="cb-kicker">Explore</div>
        <h1 class="cb-display text-h4">Biochar vs. control comparisons</h1>
      </div>
      <v-spacer />
      <v-btn color="primary" class="cb-box-flat" prepend-icon="mdi-download" :disabled="!rows.length" @click="exportCSV">CSV ({{ rows.length.toLocaleString() }} rows)</v-btn>
      <v-btn variant="outlined" prepend-icon="mdi-filter-remove" @click="reset">Reset filters</v-btn>
    </div>
    <div v-if="!data.loaded" class="pa-10 text-center"><v-progress-circular indeterminate color="primary" /></div>
    <v-row v-else>
      <v-col cols="12" md="3">
        <div class="cb-box pa-4">
          <v-text-field v-model="f.q" label="Search study, feedstock, crop, country" prepend-inner-icon="mdi-magnify" clearable class="mb-3" />
          <v-autocomplete v-model="f.category" :items="opts.category" label="Category" multiple chips closable-chips class="mb-3" />
          <v-autocomplete v-model="f.outcome" :items="opts.outcome" label="Outcome" multiple chips closable-chips class="mb-3" />
          <v-autocomplete v-model="f.paper" :items="opts.paper" label="Meta-analysis" multiple chips closable-chips class="mb-3" />
          <v-select v-model="f.feedstock_class" :items="opts.feedstock_class" label="Feedstock class" multiple chips class="mb-3" />
          <v-select v-model="f.experiment_class" :items="opts.experiment_class" label="Experiment type" multiple chips class="mb-3" />
          <v-select v-model="f.texture_class" :items="opts.texture_class" label="Soil texture" multiple chips class="mb-3" />
          <v-select v-model="f.climate_class" :items="opts.climate_class" label="Climate" multiple chips class="mb-3" />
          <v-select v-model="f.pyrolysis_tech" :items="opts.pyrolysis_tech" label="Production technology" multiple chips class="mb-3" />
          <div v-for="r in ranges" :key="r.key" class="mt-2">
            <div class="d-flex align-center text-body-2 font-weight-bold">{{ r.label }}<v-spacer /><span class="cb-mono">{{ f[r.key][0] }}–{{ f[r.key][1] }}</span></div>
            <v-range-slider v-model="f[r.key]" :min="r.min" :max="r.max" :step="r.step" color="accent" hide-details density="compact" />
          </div>
          <v-switch v-model="f.keepMissing" color="accent" density="compact" hide-details label="Keep rows where a ranged value is missing" />
          <v-switch v-model="f.onlyVar" color="accent" density="compact" hide-details label="Only rows with sampling variance" />
        </div>
      </v-col>
      <v-col cols="12" md="9">
        <v-row dense>
          <v-col v-for="c in cards" :key="c.k" cols="6" lg="3">
            <div class="cb-box pa-3 h-100">
              <div class="cb-kicker">{{ c.k }}</div>
              <div class="cb-display text-h5 mt-1">{{ c.v }}</div>
              <div class="text-caption mt-1">{{ c.sub }}</div>
            </div>
          </v-col>
        </v-row>
        <v-alert v-for="w in warnings" :key="w" type="warning" variant="tonal" density="compact" class="mt-3 cb-box-flat" :text="w" />
        <v-row class="mt-1">
          <v-col cols="12" lg="6">
            <div class="cb-box pa-3">
              <div class="font-weight-bold mb-2">Distribution of effects (% change vs. control)</div>
              <ChartCanvas :config="histConfig" :height="240" />
            </div>
          </v-col>
          <v-col cols="12" lg="6">
            <div class="cb-box pa-3">
              <div class="d-flex align-center mb-2 ga-2">
                <span class="font-weight-bold">Effect vs.</span>
                <v-select v-model="xvar" :items="xvars" item-title="label" item-value="key" style="max-width: 240px" />
              </div>
              <ChartCanvas :config="scatterConfig" :height="208" />
            </div>
          </v-col>
        </v-row>
        <div class="cb-box mt-4">
          <div class="d-flex align-center pa-3 ga-2">
            <span class="font-weight-bold">Records</span>
            <v-spacer />
            <v-select v-model="shownCols" :items="allCols" item-title="title" item-value="key" label="Columns" multiple style="max-width: 360px">
              <template #selection="{ index }"><span v-if="index === 0" class="text-caption">{{ shownCols.length }} columns</span></template>
            </v-select>
          </div>
          <v-data-table :headers="headers" :items="rows" :items-per-page="25" density="compact" class="cb-table" hover
            @click:row="(_, { item }) => (detail = item)">
            <template #item.effect_pct="{ value }"><span class="cb-mono" :class="value > 0 ? 'text-success' : value < 0 ? 'text-error' : ''">{{ fmt(value) }}</span></template>
            <template #item.meta_analysis="{ item }"><router-link class="cb-link" :to="`/meta-analyses/${item.paper_id}`" @click.stop>{{ item.meta_analysis }}</router-link></template>
          </v-data-table>
        </div>
      </v-col>
    </v-row>
    <v-dialog :model-value="!!detail" max-width="760" @update:model-value="detail = null">
      <div v-if="detail" class="cb-box pa-5">
        <div class="cb-kicker">{{ detail.obs_id }} · {{ detail.category }}</div>
        <h3 class="cb-display text-h6 mb-1">{{ detail.outcome_label }}: {{ fmt(detail.effect_pct) }}</h3>
        <div class="text-body-2 mb-3">{{ detail.study_ref }} — via <router-link class="cb-link" :to="`/meta-analyses/${detail.paper_id}`">{{ detail.meta_analysis }}</router-link>
          <span v-if="detail.study_doi"> · <a class="cb-link" :href="`https://doi.org/${detail.study_doi}`" target="_blank" rel="noopener">DOI</a></span></div>
        <v-table density="compact">
          <tbody>
            <tr v-for="[k, v] in detailRows" :key="k"><td class="cb-mono text-caption" style="width: 40%">{{ k }}</td><td>{{ v }}</td></tr>
          </tbody>
        </v-table>
        <div class="text-right mt-3"><v-btn variant="outlined" @click="detail = null">Close</v-btn></div>
      </div>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { reactive, ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useData } from '@/composables/useData'
import { summarise, histogram, fmtPct, toCSV, download } from '@/utils/stats'
import ChartCanvas from '@/components/ChartCanvas.vue'

const data = useData()
const route = useRoute(); const router = useRouter()
const ranges = [
  { key: 'pyrolysis_temp_c', label: 'Pyrolysis temperature (°C)', min: 100, max: 1200, step: 25 },
  { key: 'biochar_ph', label: 'Biochar pH', min: 2, max: 14, step: 0.5 },
  { key: 'soil_ph', label: 'Soil pH', min: 3, max: 10, step: 0.25 },
]
const blankF = () => ({ q: '', category: [], outcome: [], paper: [], feedstock_class: [], experiment_class: [], texture_class: [], climate_class: [], pyrolysis_tech: [],
  pyrolysis_temp_c: [100, 1200], biochar_ph: [2, 14], soil_ph: [3, 10], keepMissing: true, onlyVar: false })
const f = reactive(blankF())
const LISTS = ['category', 'outcome', 'paper', 'feedstock_class', 'experiment_class', 'texture_class', 'climate_class', 'pyrolysis_tech']
// URL -> filters
for (const k of LISTS) if (route.query[k]) f[k] = String(route.query[k]).split('|')
if (route.query.study) f.q = String(route.query.study)
if (route.query.q) f.q = String(route.query.q)
for (const r of ranges) if (route.query[r.key]) f[r.key] = String(route.query[r.key]).split('_').map(Number)
// filters -> URL
watch(f, () => {
  const query = {}
  for (const k of LISTS) if (f[k].length) query[k] = f[k].join('|')
  if (f.q) query.q = f.q
  for (const r of ranges) if (f[r.key][0] !== r.min || f[r.key][1] !== r.max) query[r.key] = f[r.key].join('_')
  router.replace({ query })
}, { deep: true })
function reset() { Object.assign(f, blankF()) }

const uniq = (k) => [...new Set(data.obs.map((o) => o[k]).filter(Boolean))].sort()
const opts = computed(() => {
  if (!data.loaded) return {}
  return {
    category: data.meta.categories.filter((c) => data.obs.some((o) => o.category_id === c.category_id)).map((c) => ({ title: c.short_name, value: c.category_id })),
    outcome: data.meta.outcomes.map((o) => ({ title: o.label, value: o.outcome })),
    paper: data.meta.papers.filter((p) => p.n_observations > 0).map((p) => ({ title: `${p.first_author} et al. ${p.year}`, value: p.paper_id })),
    feedstock_class: uniq('feedstock_class'), experiment_class: uniq('experiment_class'), texture_class: uniq('texture_class'),
    climate_class: uniq('climate_class'), pyrolysis_tech: uniq('pyrolysis_tech'),
  }
})

const rows = computed(() => {
  if (!data.loaded) return []
  const q = (f.q || '').toLowerCase().trim()
  const sets = Object.fromEntries(LISTS.map((k) => [k, new Set(f[k])]))
  return data.obs.filter((o) => {
    if (sets.category.size && !sets.category.has(o.category_id)) return false
    if (sets.outcome.size && !sets.outcome.has(o.outcome)) return false
    if (sets.paper.size && !sets.paper.has(o.paper_id)) return false
    for (const k of ['feedstock_class', 'experiment_class', 'texture_class', 'climate_class', 'pyrolysis_tech']) if (sets[k].size && !sets[k].has(o[k])) return false
    for (const r of ranges) {
      const v = o[r.key]; const [a, b] = f[r.key]
      if (v === undefined) { if (!f.keepMissing && (a !== r.min || b !== r.max)) return false }
      else if (v < a || v > b) return false
    }
    if (f.onlyVar && !(o.effect_var > 0)) return false
    if (q) {
      const hay = `${o.study_ref ?? ''} ${o.study_key ?? ''} ${o.feedstock_raw ?? ''} ${o.crop ?? ''} ${o.country ?? ''} ${o.outcome_label} ${o.soil_type ?? ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const S = computed(() => summarise(rows.value))
const fmt = (v) => fmtPct(v, 1)
const cards = computed(() => [
  { k: 'Comparisons', v: S.value.n.toLocaleString(), sub: `${S.value.studies.toLocaleString()} primary-study keys` },
  { k: 'Unweighted mean', v: fmtPct(S.value.unweightedPct), sub: `median ${fmtPct(S.value.medianPct)}` },
  { k: 'Random-effects mean', v: fmtPct(S.value.rePct), sub: Number.isFinite(S.value.reLo) ? `95% CI ${fmtPct(S.value.reLo)} to ${fmtPct(S.value.reHi)} · n=${S.value.nVar}` : 'needs ≥3 rows with variance' },
  { k: 'Heterogeneity I²', v: Number.isFinite(S.value.I2) ? `${S.value.I2.toFixed(0)} %` : '–', sub: 'DerSimonian–Laird' },
])
const warnings = computed(() => {
  const w = []; const outs = new Set(rows.value.map((r) => r.outcome))
  if (outs.size > 1) w.push(`The summary pools ${outs.size} different outcomes. Select one outcome for an interpretable mean effect.`)
  const byOut = {}; rows.value.forEach((r) => { (byOut[r.outcome] ??= new Set()).add(r.paper_id) })
  const dup = Object.entries(byOut).filter(([, s]) => s.size > 1).map(([k]) => data.meta.outcomeIndex[k]?.label ?? k)
  if (dup.length) w.push(`${dup.join(', ')}: data from more than one meta-analysis — the same primary study can appear twice. Filter to one meta-analysis to avoid double-counting.`)
  return w
})

const histConfig = computed(() => {
  const bins = histogram(rows.value.map((r) => r.effect_pct), 30, -100, 200)
  return { type: 'bar', data: { labels: bins.map((b) => `${b.x0.toFixed(0)}`), datasets: [{ data: bins.map((b) => b.n), backgroundColor: bins.map((b) => (b.x1 <= 0 ? '#26285A' : '#DA7C75')), borderColor: '#1A1A1A', borderWidth: 1, barPercentage: 1, categoryPercentage: 1 }] },
    options: { plugins: { legend: { display: false }, tooltip: { callbacks: { title: (i) => `${bins[i[0].dataIndex].x0.toFixed(0)} to ${bins[i[0].dataIndex].x1.toFixed(0)} %` } } },
      scales: { x: { title: { display: true, text: 'Change vs. control (%) — values beyond −100…+200 % in the end bins' }, ticks: { maxTicksLimit: 10 } }, y: { title: { display: true, text: 'Comparisons' } } } } }
})
const xvars = [
  { key: 'pyrolysis_temp_c', label: 'Pyrolysis temperature (°C)' }, { key: 'biochar_ph', label: 'Biochar pH' }, { key: 'biochar_c_pct', label: 'Biochar C (%)' },
  { key: 'biochar_cn', label: 'Biochar C/N' }, { key: 'biochar_ssa_m2g', label: 'Biochar surface area (m²/g)' }, { key: 'rate_t_ha', label: 'Rate (t/ha)' },
  { key: 'rate_pct_w', label: 'Rate (% w/w)' }, { key: 'soil_ph', label: 'Soil pH' }, { key: 'soc_g_kg', label: 'Soil organic C (g/kg)' },
  { key: 'clay_pct', label: 'Clay (%)' }, { key: 'duration_days', label: 'Duration (days)' },
]
const xvar = ref('pyrolysis_temp_c')
const scatterConfig = computed(() => {
  const pts = rows.value.filter((r) => Number.isFinite(r[xvar.value]) && Number.isFinite(r.effect_pct)).map((r) => ({ x: r[xvar.value], y: Math.max(-100, Math.min(300, r.effect_pct)) }))
  return { type: 'scatter', data: { datasets: [{ data: pts, pointRadius: 2.5, backgroundColor: 'rgba(218,124,117,0.55)', borderColor: 'rgba(26,26,26,0.6)', borderWidth: 0.5 }] },
    options: { plugins: { legend: { display: false } }, scales: { x: { title: { display: true, text: `${xvars.find((v) => v.key === xvar.value).label} · n=${pts.length}` } }, y: { title: { display: true, text: 'Change (%)' }, suggestedMin: -100 } } } }
})

const allCols = [
  ['meta_analysis', 'Meta-analysis'], ['outcome_label', 'Outcome'], ['study_ref', 'Primary study'], ['effect_pct', 'Effect'], ['feedstock_raw', 'Feedstock'],
  ['feedstock_class', 'Feedstock class'], ['pyrolysis_temp_c', 'Pyrolysis °C'], ['pyrolysis_tech', 'Technology'], ['biochar_ph', 'Biochar pH'], ['biochar_c_pct', 'Biochar C %'],
  ['biochar_cn', 'Biochar C/N'], ['biochar_ash_pct', 'Ash %'], ['biochar_ssa_m2g', 'SSA m²/g'], ['rate_t_ha', 'Rate t/ha'], ['rate_pct_w', 'Rate % w/w'],
  ['soil_ph', 'Soil pH'], ['soc_g_kg', 'SOC g/kg'], ['texture_class', 'Texture'], ['clay_pct', 'Clay %'], ['experiment_class', 'Design'], ['duration_days', 'Days'],
  ['crop', 'Crop'], ['fertilizer', 'Fertiliser'], ['country', 'Country'], ['climate_class', 'Climate'], ['effect', 'lnRR'], ['effect_var', 'Var(lnRR)'],
].map(([key, title]) => ({ key, title }))
const shownCols = ref(['meta_analysis', 'outcome_label', 'study_ref', 'effect_pct', 'feedstock_raw', 'pyrolysis_temp_c', 'biochar_ph', 'rate_t_ha', 'rate_pct_w', 'soil_ph', 'texture_class', 'experiment_class', 'crop', 'country'])
const headers = computed(() => allCols.filter((c) => shownCols.value.includes(c.key)).map((c) => ({ ...c, sortable: true })))
const detail = ref(null)
const detailRows = computed(() => detail.value ? Object.entries(detail.value).filter(([k]) => !['outcome_label', 'category', 'meta_analysis'].includes(k)).map(([k, v]) => [k, typeof v === 'number' ? +v.toPrecision(5) : v]) : [])

function exportCSV() {
  const cols = [...new Set(data.obs.flatMap((o) => Object.keys(o)))]
  download(`charbase_${new Date().toISOString().slice(0, 10)}_${rows.value.length}rows.csv`, toCSV(rows.value, cols))
}
</script>