<template>
  <div class="forest" :style="{ minHeight: '40px' }">
    <svg :viewBox="`0 0 ${W} ${H}`" width="100%" :height="H" role="img" :aria-label="title || 'Forest plot'">
      <g :transform="`translate(${L},${T})`">
        <line :x1="x(0)" :x2="x(0)" y1="-6" :y2="innerH + 4" stroke="currentColor" stroke-opacity=".45" stroke-dasharray="3 3" />
        <g v-for="t in ticks" :key="t">
          <line :x1="x(t)" :x2="x(t)" :y1="innerH + 2" :y2="innerH + 6" stroke="currentColor" />
          <text :x="x(t)" :y="innerH + 18" text-anchor="middle" class="tick">{{ t > 0 ? '+' : '' }}{{ t }}</text>
        </g>
        <text :x="innerW / 2" :y="innerH + 34" text-anchor="middle" class="axis">{{ xlabel }}</text>
        <g v-for="(r, i) in rows" :key="i" :transform="`translate(0,${i * rowH + rowH / 2})`">
          <text :x="-10" y="4" text-anchor="end" class="lab"><title>{{ r.label }}</title>{{ trunc(r.label) }}</text>
          <line v-if="isNum(r.lo) && isNum(r.hi)" :x1="x(clip(r.lo))" :x2="x(clip(r.hi))" y1="0" y2="0" stroke="currentColor" stroke-width="1.6" />
          <rect :x="x(clip(r.est)) - 5" y="-5" width="10" height="10" :fill="r.color || 'var(--cb-rose)'" stroke="currentColor" stroke-width="1.2" />
          <text :x="innerW + 8" y="4" class="val">{{ fmt(r.est) }}<tspan v-if="r.n" class="n"> n={{ r.n }}</tspan></text>
        </g>
      </g>
    </svg>
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ rows: { type: Array, required: true }, xlabel: { type: String, default: 'Change vs. control (%)' }, title: String, labelWidth: { type: Number, default: 230 } })
const W = 760, T = 8, rowH = 22
const L = computed(() => props.labelWidth)
const R = 110
const innerW = computed(() => W - L.value - R)
const innerH = computed(() => props.rows.length * rowH)
const H = computed(() => innerH.value + T + 44)
const isNum = Number.isFinite
const vals = computed(() => props.rows.flatMap((r) => [r.est, r.lo, r.hi]).filter(isNum))
const lo = computed(() => Math.max(-100, Math.min(-10, ...vals.value)))
const hi = computed(() => Math.min(300, Math.max(10, ...vals.value)))
const clip = (v) => Math.min(hi.value, Math.max(lo.value, v))
const x = (v) => ((v - lo.value) / (hi.value - lo.value)) * innerW.value
const ticks = computed(() => {
  const span = hi.value - lo.value; const step = span > 200 ? 50 : span > 80 ? 25 : span > 40 ? 10 : 5
  const out = []; for (let t = Math.ceil(lo.value / step) * step; t <= hi.value; t += step) out.push(t); return out
})
const fmt = (v) => (isNum(v) ? `${v > 0 ? '+' : ''}${Math.abs(v) < 10 ? v.toFixed(1) : v.toFixed(0)}` : '–')
const trunc = (s) => (s && s.length > 34 ? s.slice(0, 33) + '…' : s)
const L_ = L
</script>

<style scoped>
.forest svg { overflow: visible; font-family: 'Space Grotesk', sans-serif; color: rgb(var(--v-theme-on-surface)); }
.tick { font-size: 10px; fill: currentColor; font-family: 'Space Mono', monospace; }
.axis { font-size: 11px; fill: currentColor; }
.lab { font-size: 11.5px; fill: currentColor; }
.val { font-size: 11px; fill: currentColor; font-family: 'Space Mono', monospace; }
.n { opacity: .6; }
</style>