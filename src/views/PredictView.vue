<template>
  <v-container fluid class="pa-4 pa-md-6" style="max-width:860px">
    <div class="cb-kicker">Prediction tool</div>
    <h1 class="text-h5 font-weight-bold mb-1">Predict your scenario</h1>
    <p class="text-body-2 text-medium-emphasis mb-6">
      Enter your biochar and soil properties to get a model-predicted effect size.
      Estimates come from LightGBM models trained on {{ totalObs.toLocaleString() }} observations;
      reliability varies by outcome (shown as CV R²).
    </p>

    <v-row>
      <!-- ── Form ───────────────────────────────────────────── -->
      <v-col cols="12" md="7">
        <v-card flat border class="pa-5 mb-4">
          <!-- Outcome -->
          <div class="text-overline text-medium-emphasis mb-1">Outcome to predict</div>
          <v-select
            v-model="form.outcome"
            :items="outcomeItems"
            item-title="label"
            item-value="value"
            label="Outcome"
            density="compact"
            variant="outlined"
            class="mb-4"
          >
            <template #item="{ item, props }">
              <v-list-item v-bind="props">
                <template #append>
                  <v-chip size="x-small" :color="r2Color(item.raw.r2)" label>
                    R²&nbsp;{{ item.raw.r2.toFixed(2) }}
                  </v-chip>
                </template>
              </v-list-item>
            </template>
          </v-select>

          <!-- Key inputs -->
          <div class="text-overline text-medium-emphasis mb-2">Key predictors</div>

          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field v-model.number="form.soil_ph"
                label="Soil pH" type="number" min="3" max="10" step="0.1"
                density="compact" variant="outlined" hint="4–9 typical"
                persistent-hint />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model.number="form.rate_t_ha"
                label="Application rate (t/ha)" type="number" min="0" max="100"
                density="compact" variant="outlined" hint="e.g. 10–40" persistent-hint />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="form.crop"
                :items="cropItems" label="Crop species"
                density="compact" variant="outlined" clearable />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="form.feedstock_class"
                :items="feedstockItems" label="Feedstock class"
                density="compact" variant="outlined" clearable />
            </v-col>
          </v-row>

          <!-- Optional inputs -->
          <v-expansion-panels flat class="mt-3">
            <v-expansion-panel>
              <v-expansion-panel-title class="text-body-2 text-medium-emphasis px-0">
                Additional inputs (optional)
              </v-expansion-panel-title>
              <v-expansion-panel-text class="px-0">
                <v-row dense class="mt-1">
                  <v-col cols="12" sm="6">
                    <v-text-field v-model.number="form.pyrolysis_temp_c"
                      label="Pyrolysis temperature (°C)" type="number" min="200" max="1000"
                      density="compact" variant="outlined" />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model.number="form.biochar_ph"
                      label="Biochar pH" type="number" min="4" max="13" step="0.1"
                      density="compact" variant="outlined" />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model.number="form.biochar_ssa_m2g"
                      label="Biochar SSA (m²/g)" type="number" min="0"
                      density="compact" variant="outlined" />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model.number="form.soc_g_kg"
                      label="Soil organic C (g/kg)" type="number" min="0"
                      density="compact" variant="outlined" />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model.number="form.duration_days"
                      label="Experiment duration (days)" type="number" min="1"
                      density="compact" variant="outlined" />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model.number="form.n_input_kg_ha"
                      label="N fertiliser input (kg/ha)" type="number" min="0"
                      density="compact" variant="outlined" />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-select v-model="form.texture_class"
                      :items="['coarse','medium','fine']" label="Soil texture class"
                      density="compact" variant="outlined" clearable />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-select v-model="form.experiment_class"
                      :items="['field','pot','pot_or_column','incubation']"
                      label="Experiment class"
                      density="compact" variant="outlined" clearable />
                  </v-col>
                </v-row>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>

          <v-btn
            block color="primary" class="mt-5" size="large"
            :loading="running" :disabled="!form.outcome"
            @click="run"
          >
            Predict
          </v-btn>
        </v-card>
      </v-col>

      <!-- ── Result panel ───────────────────────────────────── -->
      <v-col cols="12" md="5">
        <v-card flat border class="pa-5 d-flex flex-column" style="min-height:260px">
          <template v-if="!result && !error">
            <div class="d-flex flex-column align-center justify-center flex-grow-1 text-medium-emphasis" style="min-height:200px">
              <v-icon size="48" class="mb-3 opacity-30">mdi-chart-bell-curve</v-icon>
              <span class="text-body-2">Fill in the form and click Predict</span>
            </div>
          </template>

          <template v-if="error">
            <v-alert type="warning" variant="tonal" density="compact">{{ error }}</v-alert>
          </template>

          <template v-if="result">
            <div class="text-overline text-medium-emphasis mb-1">{{ outcomeLabel }}</div>
            <div class="d-flex align-baseline gap-2 mb-1">
              <span class="text-h3 font-weight-black"
                :style="{ color: resultColor }">
                {{ result.pct >= 0 ? '+' : '' }}{{ result.pct.toFixed(1) }}%
              </span>
            </div>
            <div class="text-body-2 text-medium-emphasis mb-4">
              predicted change relative to no-biochar control
            </div>

            <div class="d-flex align-center gap-2 mb-2">
              <v-chip size="small" :color="r2Color(result.r2)" label>
                CV R² {{ result.r2.toFixed(2) }}
              </v-chip>
              <span class="text-caption text-medium-emphasis">{{ r2Label }}</span>
            </div>

            <v-divider class="my-3" />

            <div class="text-body-2 mb-1"><strong>Interpretation</strong></div>
            <div class="text-body-2 text-medium-emphasis">{{ interpretation }}</div>

            <v-alert v-if="result.r2 < 0.3" type="info" variant="tonal"
              density="compact" class="mt-3 text-caption">
              This outcome has a low CV R² ({{ result.r2.toFixed(2) }}).
              The prediction direction may be informative but the magnitude is uncertain.
            </v-alert>
          </template>
        </v-card>

        <!-- Feature importance reminder -->
        <v-card flat border class="pa-4 mt-4 text-caption text-medium-emphasis">
          <strong>Top predictors (SHAP):</strong>
          soil pH · application rate · crop species · biochar pH · pyrolysis T · biochar SSA
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { loadModel, predict, availableOutcomes } from '@/utils/inference.js'

const model   = ref(null)
const running = ref(false)
const result  = ref(null)
const error   = ref(null)

const OUTCOME_LABELS = {
  crop_yield:              'Crop yield',
  cd_in_plant:             'Cd uptake by plants',
  fungal_biomass_plfa:     'Fungal biomass (PLFA)',
  bacterial_biomass_plfa:  'Bacterial biomass (PLFA)',
  microbial_biomass_plfa:  'Total microbial biomass (PLFA)',
  pb_in_plant:             'Pb uptake by plants',
  zn_in_plant:             'Zn uptake by plants',
  actinomycetes_plfa:      'Actinomycetes (PLFA)',
  c_cycling_enzymes:       'C-cycling enzyme activity',
  ch4_emission:            'CH₄ emission',
  fungi_bacteria_ratio:    'Fungi:bacteria ratio',
  soil_nitrate:            'Soil nitrate concentration',
  n2o_emission:            'N₂O emission',
  gram_negative_plfa:      'Gram-negative bacteria (PLFA)',
  gram_positive_plfa:      'Gram-positive bacteria (PLFA)',
  as_in_plant:             'As uptake by plants',
  n_cycling_enzymes:       'N-cycling enzyme activity',
  ni_in_plant:             'Ni uptake by plants',
  bacterial_diversity:     'Bacterial diversity',
  nitrate_leaching:        'Nitrate leaching',
  cu_in_plant:             'Cu uptake by plants',
}

const CROP_ITEMS = [
  'Maize','Wheat','Rice','Barley','Soybean','Ryegrass','Radish',
  'Faba bean','Peanut','Pepper','Bean','Clover','Cowpea','Cassava',
  'Sugar beet','Sweet potato','Tomato','Spinach','Lettuce','Oat',
  'Sunflower','Cotton','Tobacco','Mung bean','Canola',
]

const FEEDSTOCK_ITEMS = [
  { title: 'Wood / woody biomass', value: 'wood' },
  { title: 'Crop residue / straw', value: 'crop_residue' },
  { title: 'Manure', value: 'manure' },
  { title: 'Biosolids / sewage sludge', value: 'biosolids_sludge' },
  { title: 'Other / mixed waste', value: 'other_waste' },
]

const totalObs = 6637

const form = ref({
  outcome: 'crop_yield',
  soil_ph: null,
  rate_t_ha: null,
  crop: null,
  feedstock_class: null,
  pyrolysis_temp_c: null,
  biochar_ph: null,
  biochar_ssa_m2g: null,
  soc_g_kg: null,
  duration_days: null,
  n_input_kg_ha: null,
  texture_class: null,
  experiment_class: null,
})

const outcomeItems = computed(() => {
  if (!model.value) return []
  return availableOutcomes(model.value).map(([o, r2]) => ({
    value: o,
    label: OUTCOME_LABELS[o] ?? o,
    r2,
  }))
})

const cropItems    = CROP_ITEMS.sort()
const feedstockItems = FEEDSTOCK_ITEMS

const outcomeLabel = computed(() => OUTCOME_LABELS[form.value.outcome] ?? form.value.outcome)

function r2Color (r2) {
  if (r2 >= 0.5) return 'success'
  if (r2 >= 0.3) return 'warning'
  return 'error'
}

const r2Label = computed(() => {
  if (!result.value) return ''
  const r2 = result.value.r2
  if (r2 >= 0.6) return 'High confidence'
  if (r2 >= 0.4) return 'Moderate confidence'
  if (r2 >= 0.2) return 'Low confidence'
  return 'Very low confidence'
})

const resultColor = computed(() => {
  if (!result.value) return '#333'
  const p = result.value.pct
  if (Math.abs(p) < 5) return '#555'
  // outcomes where decrease = good (emissions, heavy metals)
  const lowerBetter = ['n2o_emission','ch4_emission','nitrate_leaching',
    'cd_in_plant','pb_in_plant','zn_in_plant','cu_in_plant','as_in_plant','ni_in_plant']
  const isGood = lowerBetter.includes(form.value.outcome) ? p < 0 : p > 0
  return isGood ? '#1A7A6A' : '#C0392B'
})

const interpretation = computed(() => {
  if (!result.value) return ''
  const p = result.value.pct
  const o = form.value.outcome
  const lowerBetter = ['n2o_emission','ch4_emission','nitrate_leaching',
    'cd_in_plant','pb_in_plant','zn_in_plant','cu_in_plant','as_in_plant','ni_in_plant']
  const dir = p >= 0 ? 'increase' : 'decrease'
  const mag = Math.abs(p)
  const good = lowerBetter.includes(o) ? p < 0 : p > 0
  const qual = mag < 5 ? 'negligible' : mag < 15 ? 'modest' : mag < 40 ? 'substantial' : 'large'
  const valence = good ? 'favourable' : 'unfavourable'
  return `Biochar application is predicted to ${dir} ${OUTCOME_LABELS[o] ?? o} by ${mag.toFixed(1)}% — a ${qual}, ${valence} effect under these conditions.`
})

async function run () {
  error.value  = null
  result.value = null
  running.value = true
  try {
    if (!model.value) model.value = await loadModel()
    const inputs = { ...form.value }
    // Map crop to match model's training vocab (case-insensitive best effort)
    if (inputs.crop) {
      inputs.crop = inputs.crop.charAt(0).toUpperCase() + inputs.crop.slice(1).toLowerCase()
    }
    result.value = predict(model.value, form.value.outcome, inputs)
    if (!result.value) error.value = 'Model not available for this outcome.'
  } catch (e) {
    error.value = `Prediction error: ${e.message}`
  } finally {
    running.value = false
  }
}

onMounted(async () => {
  try { model.value = await loadModel() } catch {}
})
</script>
