/**
 * Client-side LightGBM inference for CharBase.
 * Loads charbase_model.json once (cached), then runs in-browser.
 *
 * Usage:
 *   import { loadModel, predict } from '@/utils/inference.js'
 *   const model = await loadModel()
 *   const result = predict(model, 'crop_yield', { soil_ph: 6.5, rate_t_ha: 10, ... })
 *   // result = { pct: 12.3, r2: 0.47 }
 */

let _modelCache = null

export async function loadModel () {
  if (_modelCache) return _modelCache
  const resp = await fetch(import.meta.env.BASE_URL + 'model/charbase_model.json')
  if (!resp.ok) throw new Error('Failed to load model JSON')
  _modelCache = await resp.json()
  return _modelCache
}

/** Walk one compressed tree node. Leaf values already include LR shrinkage. */
function walkNode (node, vec) {
  if ('v' in node) return node.v
  const val = vec[node.f]
  const missing = val === null || val === undefined || (typeof val === 'number' && isNaN(val))
  let goLeft
  if (missing) {
    goLeft = node.dl
  } else if (node.dt === '<=') {
    goLeft = val <= Number(node.t)
  } else {
    // categorical: threshold is '||'-joined set of int codes that go LEFT
    const allowed = new Set(node.t.split('||'))
    goLeft = allowed.has(String(Math.round(val)))
  }
  return walkNode(goLeft ? node.l : node.r, vec)
}

/**
 * Run inference for a single outcome.
 * @param {object}  model      - loaded model JSON
 * @param {string}  outcome    - e.g. 'crop_yield'
 * @param {object}  inputs     - {feature_name: value, ...}  missing → NaN
 * @returns {{ pct: number, r2: number } | null}
 */
export function predict (model, outcome, inputs) {
  const outData = model.outcomes[outcome]
  if (!outData) return null

  // Build numeric feature vector (same order as model.features)
  const vec = model.features.map(f => {
    const v = inputs[f]
    if (v === null || v === undefined || v === '') return NaN
    if (outData.cat_mappings[f]) {
      const code = outData.cat_mappings[f][String(v)]
      return code !== undefined ? code : NaN
    }
    const n = Number(v)
    return isNaN(n) ? NaN : n
  })

  const logRatio = outData.trees.reduce((sum, t) => sum + walkNode(t, vec), 0)
  return {
    pct: (Math.exp(logRatio) - 1) * 100,
    r2:  model.r2[outcome] ?? null,
  }
}

/** Available outcomes with R² (sorted by R² descending). */
export function availableOutcomes (model) {
  return Object.entries(model.r2)
    .filter(([o]) => o in model.outcomes)
    .sort((a, b) => b[1] - a[1])
}
