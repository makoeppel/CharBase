import '@mdi/font/css/materialdesignicons.css'
import '@fontsource/archivo-black/400.css'
import '@fontsource/space-grotesk/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/space-mono/400.css'
import 'leaflet/dist/leaflet.css'
import '@/assets/site.css'
import { createApp } from 'vue'
import App from '@/App.vue'
import vuetify from '@/plugins/vuetify'
import router from '@/router'

createApp(App).use(vuetify).use(router).mount('#app')