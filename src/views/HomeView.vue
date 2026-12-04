<template>
  <div>
    <section class="cb-hero px-4 px-md-10 py-10">
      <div class="cb-kicker mb-2">AIRA Holding · open research data</div>
      <h1 class="cb-display text-h3 text-md-h2" style="max-width: 980px">What does biochar do in soil? Search the evidence behind 26 global meta-analyses.</h1>
      <p class="text-body-1 mt-4" style="max-width: 760px">
        CharBase harmonises the published datasets of the meta-analyses reviewed by
        <a class="cb-link" href="https://doi.org/10.1111/gcbb.12889" target="_blank" rel="noopener">Schmidt et al. (2021)</a>
        into one searchable database: each record is a biochar-vs-control comparison with the biochar, soil and experimental conditions under which it was measured.
      </p>
      <div class="d-flex flex-wrap ga-3 mt-6">
        <v-btn size="large" color="primary" class="cb-box-flat" to="/explore" prepend-icon="mdi-table-search">Explore the data</v-btn>
        <v-btn size="large" variant="outlined" to="/meta-analyses" prepend-icon="mdi-book-open-variant">Browse meta-analyses</v-btn>
        <v-btn size="large" variant="outlined" to="/about" prepend-icon="mdi-download">Download</v-btn>
      </div>
    </section>
    <v-container fluid class="px-4 px-md-10">
      <v-row v-if="data.loaded" dense class="mb-6">
        <v-col v-for="s in stats" :key="s.k" cols="6" md="2">
          <div class="cb-box pa-3 h-100"><div class="cb-display text-h4">{{ s.v }}</div><div class="cb-kicker mt-1">{{ s.k }}</div></div>
        </v-col>
      </v-row>
      <h2 class="cb-display text-h5 mb-3">The nine effect categories</h2>
      <v-row v-if="data.loaded">
        <v-col v-for="c in cats" :key="c.category_id" cols="12" sm="6" lg="4">
          <div class="cb-box pa-4 h-100 d-flex flex-column">
            <div class="cb-kicker">{{ c.category_id.slice(0, 2) }}</div>
            <div class="cb-display text-h6 mb-1">{{ c.short_name }}</div>
            <div class="text-body-2 mb-3" style="opacity: .8">{{ c.schmidt2021_heading }}</div>
            <div class="text-body-2 mb-2">
              <div v-for="e in c.headline" :key="e.parameter + e.paper_id" class="d-flex">
                <span>{{ e.parameter }}</span><v-spacer /><span class="cb-mono">{{ e.effect_metric === 'percent_change_RR' ? `${e.effect > 0 ? '+' : ''}${e.effect} %` : `${e.effect} (${e.effect_metric.replace('_', ' ')})` }}</span>
              </div>
            </div>
            <v-spacer />
            <div class="d-flex flex-wrap ga-2 mt-2">
              <v-chip size="small" variant="outlined">{{ c.nPapers }} meta-analyses</v-chip>
              <v-chip size="small" :color="c.nObs ? 'primary' : undefined" :variant="c.nObs ? 'flat' : 'outlined'">{{ c.nObs.toLocaleString() }} comparisons</v-chip>
            </div>
            <div class="d-flex ga-2 mt-3">
              <v-btn size="small" color="secondary" :disabled="!c.nObs" :to="{ path: '/explore', query: { category: c.category_id } }">Explore</v-btn>
              <v-btn size="small" variant="outlined" :to="{ path: '/meta-analyses', query: { category: c.category_id } }">Meta-analyses</v-btn>
            </div>
          </div>
        </v-col>
      </v-row>
      <div class="cb-box pa-4 my-8">
        <div class="cb-display text-h6 mb-2">How to read CharBase</div>
        <ul class="text-body-2 pl-5">
          <li>Effects are log response ratios, ln(biochar / control), shown as % change. Positive = higher than the unamended control.</li>
          <li>Meta-analyses are highly heterogeneous; grand means hide large context dependence. Filter by biochar, soil and design before drawing conclusions.</li>
          <li>The same primary study can be included in several meta-analyses. Pool within one meta-analysis, or deduplicate by primary study.</li>
          <li>Where a meta-analysis did not publish row-level data, CharBase shows its summary and subgroup effects and its list of primary studies.</li>
        </ul>
      </div>
    </v-container>
  </div>
</template>
<script setup>
import { computed } from 'vue'
import { useData } from '@/composables/useData'
const data = useData()
const stats = computed(() => {
  const c = data.meta.counts
  return [
    { k: 'comparisons', v: c.observations.toLocaleString() }, { k: 'meta-analyses', v: c.papers }, { k: 'with row-level data', v: c.row_level_papers },
    { k: 'primary studies', v: c.primary_studies.toLocaleString() }, { k: 'subgroup effects', v: c.subgroup_effects }, { k: 'mapped sites', v: c.sites },
  ]
})
const cats = computed(() => data.meta.categories.map((c) => ({
  ...c,
  nObs: data.obs.filter((o) => o.category_id === c.category_id).length,
  nPapers: data.meta.papers.filter((p) => (p.categories || '').includes(c.category_id)).length,
  headline: data.effects.summary.filter((e) => e.table1_category === c.category_id).slice(0, 4),
})))
</script>
<style scoped>
.cb-hero { border-bottom: 2px solid rgb(var(--v-theme-on-background)); background:
  linear-gradient(90deg, rgba(218,124,117,.18), rgba(222,197,147,.25)); }
</style>