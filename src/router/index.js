import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', component: () => import('@/views/HomeView.vue'), meta: { title: 'Overview' } },
  { path: '/explore', name: 'explore', component: () => import('@/views/ExploreView.vue'), meta: { title: 'Explore data' } },
  { path: '/map', name: 'map', component: () => import('@/views/MapView.vue'), meta: { title: 'Map' } },
  { path: '/meta-analyses', name: 'papers', component: () => import('@/views/PapersView.vue'), meta: { title: 'Meta-analyses' } },
  { path: '/meta-analyses/:id', name: 'paper', component: () => import('@/views/PaperView.vue'), meta: { title: 'Meta-analysis' } },
  { path: '/studies', name: 'studies', component: () => import('@/views/StudiesView.vue'), meta: { title: 'Primary studies' } },
  { path: '/predict', name: 'predict', component: () => import('@/views/PredictView.vue'), meta: { title: 'Predict' } },
  { path: '/about', name: 'about', component: () => import('@/views/AboutView.vue'), meta: { title: 'About & data' } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})
router.afterEach((to) => { document.title = `${to.meta.title ?? 'CharBase'} · CharBase` })
export default router