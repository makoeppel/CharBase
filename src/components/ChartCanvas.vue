<template><div :style="{ height: height + 'px', position: 'relative' }"><canvas ref="el" /></div></template>
<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { Chart, BarController, BarElement, ScatterController, PointElement, LinearScale, CategoryScale, Tooltip, Legend } from 'chart.js'
Chart.register(BarController, BarElement, ScatterController, PointElement, LinearScale, CategoryScale, Tooltip, Legend)
const props = defineProps({ config: { type: Object, required: true }, height: { type: Number, default: 260 } })
const el = ref(null); let chart = null
function draw() {
  if (chart) chart.destroy()
  const ink = getComputedStyle(document.body).getPropertyValue('--v-theme-on-surface')
  Chart.defaults.color = ink ? `rgb(${ink})` : '#1A1A1A'
  Chart.defaults.font.family = "'Space Grotesk', sans-serif"
  chart = new Chart(el.value, { ...props.config, options: { responsive: true, maintainAspectRatio: false, animation: false, ...props.config.options } })
}
onMounted(draw)
watch(() => props.config, draw, { deep: false })
onBeforeUnmount(() => chart && chart.destroy())
</script>