import fs from 'node:fs'
globalThis.localStorage = { getItem: () => null, setItem: () => {} }
globalThis.fetch = async (u) => { const f = 'public/' + String(u).replace(/^\//, ''); return { ok: fs.existsSync(f), status: 200, json: async () => JSON.parse(fs.readFileSync(f, 'utf8')) } }
const { render, useData } = await import('./dist-ssr/ssr-entry.js')
const d = useData(); while (!d.loaded && !d.error) await new Promise((r) => setTimeout(r, 50))
console.log('data', d.error || `ok obs=${d.obs.length}`)
const checks = {
  '/': ['What does biochar do in soil', 'The nine effect categories', 'Heavy metals'],
  '/explore?outcome=crop_yield': ['Biochar vs. control comparisons', 'Random-effects mean', 'Comparisons'],
  '/explore?paper=Borchard2019&outcome=n2o_emission': ['Random-effects mean'],
  '/meta-analyses': ['The 26 meta-analyses', 'Borchard'],
  '/meta-analyses/Borchard2019': ['Grand-mean effects', 'Subgroup (moderator) effects', 'Primary studies'],
  '/meta-analyses/He2020': ['Grand-mean effects', 'Summary effects only'],
  '/studies': ['Which field and lab studies'],
  '/about': ['Coverage', 'SQLite database', 'Caveats'],
}
let fail = 0
for (const [u, must] of Object.entries(checks)) {
  try {
    const html = await render(u)
    const miss = must.filter((m) => !html.includes(m))
    const cards = [...html.matchAll(/cb-display text-h5 mt-1">([^<]*)</g)].map((m) => m[1])
    console.log(miss.length ? 'FAIL' : 'ok  ', u, `${(html.length / 1024).toFixed(0)} kB`, miss.length ? 'missing: ' + miss.join(' | ') : '', cards.length ? 'cards: ' + cards.join(' / ') : '')
    if (miss.length) fail++
  } catch (e) { fail++; console.log('ERR ', u, e.message.split('\n')[0]) }
}
process.exit(fail ? 1 : 0)