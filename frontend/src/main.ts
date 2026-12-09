import 'github-markdown-css/github-markdown.css'
import './styles/index.scss'
import './history-patch'
import { loadDirectories, renderTree } from './directory'
import setupArticle from './article'
import showToast from "./toast"
import requester from './requester'
import './search'
import setupThemeBtn from './setupThemeBtn'

// side-nav-fold

const leftNav = document.querySelector('#app>.left-nav')!

const foldBtn = document.querySelector<HTMLElement>('#nav-fold-btn')!
foldBtn.addEventListener('click', () => {
  leftNav.classList.toggle('fold')
})

const unfoldBtn = document.querySelector<HTMLElement>('#nav-unfold-btn')!
unfoldBtn.addEventListener('click', () => {
  leftNav.classList.toggle('unfold')
})

const breadBtn = document.querySelector<HTMLElement>('#bread-btn')!
breadBtn.addEventListener('click', () => {
  leftNav.classList.toggle('show')
})

const hideBtn = document.querySelector<HTMLElement>('#hide-btn')!
hideBtn.addEventListener('click', () => {
  leftNav.classList.toggle('show')
})

const navModal = document.querySelector<HTMLElement>('.nav-modal')!
navModal.addEventListener('click', () => {
  leftNav.classList.toggle('show')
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
  if (leftNav.classList.contains('show')) {
    leftNav.classList.remove('show')
  }
  if (evt.detail.pathChanged) {
    await setupArticle(articleContainer)
    renderTree(directoryContainer)
  }
})
