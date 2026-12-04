<template>
  <v-container class="pa-4 pa-md-8" style="max-width: 1100px">
    <div class="cb-kicker">About & data</div>
    <h1 class="cb-display text-h4 mb-4">About CharBase</h1>
    <div class="cb-box pa-5 mb-5 text-body-1">
      <p>CharBase is a common database of the evidence on biochar use in agriculture. It starts from the 26 global meta-analyses selected in
        <a class="cb-link" href="https://doi.org/10.1111/gcbb.12889" target="_blank" rel="noopener">Schmidt, Kammann, Hagemann et al. (2021), GCB Bioenergy 13:1708–1730</a>,
        grouped into the same nine effect categories, and collects the data each of them published.</p>
      <p class="mt-3">For every meta-analysis the supplementary material was downloaded and parsed. Row-level tables are converted to one record per biochar-vs-control comparison, with effect sizes as log response ratios
        (lnRR = ln[mean<sub>biochar</sub>/mean<sub>control</sub>]) and harmonised biochar, soil, site and design variables. Where no row-level data were published, CharBase keeps the summary effects, subgroup effects and lists of primary studies.</p>
    </div>
    <h2 class="cb-display text-h6 mb-2">Coverage</h2>
    <div class="cb-box mb-5" v-if="data.loaded">
      <v-table density="compact">
        <thead><tr><th>Data available</th><th class="text-right">Meta-analyses</th><th>Papers</th></tr></thead>
        <tbody>
          <tr v-for="g in coverage" :key="g.k"><td class="font-weight-bold">{{ g.label }}</td><td class="text-right cb-mono">{{ g.items.length }}</td>
            <td><router-link v-for="pp in g.items" :key="pp.paper_id" :to="`/meta-analyses/${pp.paper_id}`" class="cb-link mr-2 text-body-2">{{ pp.first_author }} {{ pp.year }}</router-link></td></tr>
        </tbody>
      </v-table>
    </div>
    <h2 class="cb-display text-h6 mb-2">Download</h2>
    <div class="cb-box pa-5 mb-5">
      <div class="d-flex flex-wrap ga-3">
        <v-btn color="primary" class="cb-box-flat" :href="`${base}downloads/charbase.sqlite`" download prepend-icon="mdi-database">SQLite database</v-btn>
        <v-btn variant="outlined" :href="`${base}downloads/charbase_exports.zip`" download prepend-icon="mdi-folder-zip">CSV + Parquet (zip)</v-btn>
        <v-btn variant="outlined" :href="`${base}downloads/schema.md`" target="_blank" prepend-icon="mdi-file-document">Data dictionary</v-btn>
      </div>
      <p class="text-body-2 mt-3">Tables: <code>papers</code>, <code>categories</code>, <code>outcomes</code>, <code>observations</code>, <code>summary_effects</code>, <code>subgroup_effects</code>, <code>primary_studies</code>, <code>study_links</code>, <code>study_records</code>. Database built {{ data.meta?.built }}.</p>
    </div>
    <h2 class="cb-display text-h6 mb-2">Caveats</h2>
    <div class="cb-box pa-5 mb-5 text-body-2">
      <ul class="pl-5">
        <li>All meta-analyses showed high heterogeneity. A mean effect is a starting point, not a prediction for a given site; consult the original studies.</li>
        <li>Primary studies overlap between meta-analyses. Pooling across meta-analyses for the same outcome double-counts studies.</li>
        <li>Variables are harmonised to common units and classes; the raw value from the source is kept alongside (e.g. <code>feedstock_raw</code>, <code>pyrolysis_temp_raw</code>). Ranges are stored as midpoints.</li>
        <li>CH₄ uptake comparisons (Ji et al. 2018) use lnR of uptake magnitudes, so a positive value means a stronger sink.</li>
        <li>The Peng et al. (2018) data matrix has more rows than the n reported in that paper; all rows are kept.</li>
        <li>Transcription and parsing errors are possible. Every record points to its source file, table and row — please report errors.</li>
      </ul>
    </div>
    <h2 class="cb-display text-h6 mb-2">Licences & attribution</h2>
    <div class="cb-box pa-5 mb-5 text-body-2">
      <p>The underlying data were published by the authors of each meta-analysis as supplementary material under the terms of the respective journal. CharBase redistributes harmonised derivatives for research and education, with attribution.
        Please cite the original meta-analysis (DOIs on each page), the primary studies, and Schmidt et al. (2021). Personal data contained in source files (e.g. author e-mail addresses) are removed.</p>
      <p class="mt-2">Base map © OpenStreetMap contributors, © CARTO.</p>
    </div>
    <h2 class="cb-display text-h6 mb-2">Cite CharBase</h2>
    <div class="cb-box pa-5 mb-5 cb-mono text-body-2">CharBase — a harmonised database of biochar meta-analysis data (version {{ data.meta?.built }}). AIRA Holding. https://charbase.aira-holding.de</div>
  </v-container>
</template>
<script setup>
import { computed } from 'vue'
import { useData } from '@/composables/useData'
const data = useData(); const base = import.meta.env.BASE_URL
const coverage = computed(() => [
  ['row_level', 'Row-level comparisons'], ['study_list_or_subgroups', 'Study lists and/or subgroup effects'], ['summary_only', 'Summary effects only'],
].map(([k, label]) => ({ k, label, items: data.meta.papers.filter((p) => p.data_status === k) })))
</script>