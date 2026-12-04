// Meta-analytic summaries of lnRR effect sizes.
const pct = (lnrr) => (Math.exp(lnrr) - 1) * 100

export function summarise(rows) {
  const ys = rows.map((r) => r.effect).filter((v) => Number.isFinite(v))
  const out = { n: rows.length, nEffect: ys.length, studies: new Set(rows.map((r) => r.study_key || r.study_ref)).size }
  if (!ys.length) return out
  const mean = ys.reduce((a, b) => a + b, 0) / ys.length
  const sorted = [...ys].sort((a, b) => a - b)
  out.unweightedPct = pct(mean)
  out.medianPct = pct(sorted[Math.floor(sorted.length / 2)])
  // DerSimonian-Laird random-effects model on rows with a sampling variance
  const v = rows.filter((r) => Number.isFinite(r.effect) && Number.isFinite(r.effect_var) && r.effect_var > 0)
  out.nVar = v.length
  if (v.length >= 3) {
    const w = v.map((r) => 1 / r.effect_var)
    const sw = w.reduce((a, b) => a + b, 0)
    const fe = v.reduce((a, r, i) => a + w[i] * r.effect, 0) / sw
    const Q = v.reduce((a, r, i) => a + w[i] * (r.effect - fe) ** 2, 0)
    const C = sw - w.reduce((a, b) => a + b * b, 0) / sw
    const tau2 = Math.max(0, (Q - (v.length - 1)) / C)
    const ws = v.map((r) => 1 / (r.effect_var + tau2))
    const sws = ws.reduce((a, b) => a + b, 0)
    const re = v.reduce((a, r, i) => a + ws[i] * r.effect, 0) / sws
    const se = Math.sqrt(1 / sws)
    out.rePct = pct(re); out.reLo = pct(re - 1.96 * se); out.reHi = pct(re + 1.96 * se)
    out.I2 = Q > 0 ? Math.max(0, (Q - (v.length - 1)) / Q) * 100 : 0
    out.tau2 = tau2
  }
  return out
}

export function histogram(values, nb = 30, lo = -100, hi = 200) {
  const step = (hi - lo) / nb
  const bins = Array.from({ length: nb }, (_, i) => ({ x0: lo + i * step, x1: lo + (i + 1) * step, n: 0 }))
  for (const v of values) {
    if (!Number.isFinite(v)) continue
    const i = Math.min(nb - 1, Math.max(0, Math.floor((v - lo) / step)))
    bins[i].n++
  }
  return bins
}

export const fmtPct = (v, d = 0) => (Number.isFinite(v) ? `${v > 0 ? '+' : ''}${v.toFixed(d)} %` : '–')

export function toCSV(rows, cols) {
  const esc = (v) => (v === undefined || v === null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v))
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n')
}

export function download(name, text, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
}