import '@fontsource/big-shoulders-display/latin-800'
import '@fontsource/big-shoulders-display/latin-900'
import '@fontsource/geist/latin-400'
import '@fontsource/geist/latin-500'
import '@fontsource/geist/latin-600'
import '@fontsource/geist-mono/latin-400'
import '@fontsource/geist-mono/latin-600'
import '@fontsource/instrument-serif/latin-400'
import '@fontsource/instrument-serif/latin-400-italic'
import './styles/tokens.css'
import './styles/base.css'
import { createLandingApp } from './app'
import { isLang } from './data/content'

// The page's language is its own <html lang>: / is English, /it/ Italian. A built page arrives with its content already
// in it (scripts/prerender.mjs) and the app takes it over; the dev server's is empty, and the app draws it.
const { lang } = document.documentElement
const root = document.getElementById('app')
if (root) createLandingApp(isLang(lang) ? lang : 'en', root.hasChildNodes()).mount(root)
