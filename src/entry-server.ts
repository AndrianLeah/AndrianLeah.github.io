// Built for Node by `npm run build` and called by scripts/prerender.mjs: each page's content as HTML, so it is there
// before, and without, the scripts.
import { renderToString } from 'vue/server-renderer'
import { createLandingApp } from './app'
import { LANGS, type Lang } from './data/content'

export { LANGS }
export const render = (lang: Lang): Promise<string> => renderToString(createLandingApp(lang))
