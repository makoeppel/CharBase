import { reactive } from 'vue'

// Loaded once and shared across views.
const state = reactive({ loaded: false, loading: false, error: null, meta: null, obs: [], effects: null, studies: null })
let pending = null

function fromColumnar({ columns, rows }) {
  return rows.map((r) => { const o = {}; columns.forEach((c, i) => { if (r[i] !== null) o[c] = r[i] }); return o })
}

export function useData() {
  if (!state.loaded && !pending) {
    state.loading = true
    const get = (f) => fetch(`${import.meta.env.BASE_URL}data/${f}`).then((r) => { if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`); return r.json() })
    pending = Promise.all([get('meta.json'), get('observations.json'), get('effects.json'), get('studies.json')])
      .then(([meta, obs, effects, studies]) => {
        const papers = Object.fromEntries(meta.papers.map((p) => [p.paper_id, p]))
        const outcomes = Object.fromEntries(meta.outcomes.map((o) => [o.outcome, o]))
        const cats = Object.fromEntries(meta.categories.map((c) => [c.category_id, c]))
        state.meta = { ...meta, paperIndex: papers, outcomeIndex: outcomes, categoryIndex: cats }
        state.obs = Object.freeze(fromColumnar(obs).map((o) => Object.freeze({
          ...o,
          outcome_label: outcomes[o.outcome]?.label ?? o.outcome,
          category: cats[o.category_id]?.short_name ?? o.category_id,
          meta_analysis: papers[o.paper_id] ? `${papers[o.paper_id].first_author} et al. ${papers[o.paper_id].year}` : o.paper_id,
        })))
        state.effects = effects
        state.studies = studies
        state.loaded = true
      })
      .catch((e) => { state.error = String(e) })
      .finally(() => { state.loading = false })
  }
  return state
}

export function paperLabel(p) {
  return p ? `${p.first_author} et al. (${p.year})` : ''
}