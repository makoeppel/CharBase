import 'vuetify/styles'
import { createVuetify } from 'vuetify'

// Same neo-brutalist palette as aira-holding.de
export default createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          background: '#F2EADB', surface: '#FBF6EC', 'on-background': '#1A1A1A', 'on-surface': '#1A1A1A',
          primary: '#DA7C75', 'on-primary': '#1A1A1A', secondary: '#DEC593', 'on-secondary': '#1A1A1A',
          accent: '#26285A', error: '#CC5A1E', info: '#26285A', success: '#4E7D5B',
        },
      },
      dark: {
        dark: true,
        colors: {
          background: '#1A1A1A', surface: '#242220', 'on-background': '#F2EADB', 'on-surface': '#F2EADB',
          primary: '#DA7C75', 'on-primary': '#1A1A1A', secondary: '#DEC593', 'on-secondary': '#1A1A1A',
          accent: '#909DAA', error: '#CC5A1E', info: '#909DAA', success: '#7FB08A',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 0, elevation: 0 },
    VChip: { rounded: 0 },
    VCard: { rounded: 0, elevation: 0 },
    VTextField: { variant: 'outlined', density: 'compact', hideDetails: 'auto' },
    VAutocomplete: { variant: 'outlined', density: 'compact', hideDetails: true },
    VSelect: { variant: 'outlined', density: 'compact', hideDetails: true },
  },
})