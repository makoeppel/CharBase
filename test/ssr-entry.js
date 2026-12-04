// Server-side smoke test: render each route with the real data and report key content.
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import App from '../src/App.vue'
import { useData } from '../src/composables/useData'

export async function render(url) {
  const routes = [
    { path: '/', component: () => import('../src/views/HomeView.vue') },
    { path: '/explore', component: () => import('../src/views/ExploreView.vue') },
    { path: '/meta-analyses', component: () => import('../src/views/PapersView.vue') },
    { path: '/meta-analyses/:id', component: () => import('../src/views/PaperView.vue') },
    { path: '/studies', component: () => import('../src/views/StudiesView.vue') },
    { path: '/about', component: () => import('../src/views/AboutView.vue') },
  ]
  const router = createRouter({ history: createMemoryHistory(), routes })
  const app = createSSRApp(App)
  app.use(createVuetify({ components, directives, ssr: true })).use(router)
  router.push(url); await router.isReady()
  const ctx = {}
  return renderToString(app, ctx)
}
export { useData }