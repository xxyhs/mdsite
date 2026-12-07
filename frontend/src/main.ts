import 'github-markdown-css/github-markdown.css'
import './styles/index.scss'
import './history-patch'
import { loadDirectories, renderTree } from './directory'
import setupArticle from './article'
import showToast from "./toast"
import requester from './requester'

import './utils'
import './search'
import setupThemeBtn from './setupThemeBtn'

// side-nav-fold
const foldBtn = document.querySelector<HTMLElement>('#nav-fold-btn')
foldBtn?.addEventListener('click', () => {
  document.querySelector('.left-nav')?.classList.toggle('fold')
})

// theme swicth
const themeSwicthBtn = document.querySelector<HTMLElement>('#theme-switch')!
setupThemeBtn(themeSwicthBtn);

// directorytree render
const directoryContainer = document.querySelector<HTMLDivElement>('#app>.left-nav>.directory')!
interface RefreshResult {
  success: boolean
}
await loadDirectories(directoryContainer);
const refreshBtn = document.querySelector<HTMLElement>('#refresh-btn')!
refreshBtn.addEventListener('click', async () => {
  const refreshResult = await requester.put<RefreshResult>('/api/tree/update')
  if (refreshResult.success) {
    showToast('Refreshed')
    await loadDirectories(directoryContainer)
  }
})

// article render and update
const articleContainer = document.querySelector<HTMLDivElement>('#markdown-body')!
await setupArticle(articleContainer);
window.addEventListener('locationchange', async (event) => {
  const evt = event as CustomEvent;
  if (evt.detail.pathChanged) {
    await setupArticle(articleContainer)
    renderTree(directoryContainer)
  }
})
