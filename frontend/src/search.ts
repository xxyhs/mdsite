import requester from "./requester"
import {debounce} from "lodash"
interface SearchResult {
  title: string,
  file_path: string,
  rank: number
}

type inputHandler = (event: InputEvent) => void;

const searchBtn = document.querySelector<HTMLElement>('#search-btn')!
const searchModal = document.querySelector<HTMLElement>('#search-modal')!
const searchDialog = document.querySelector<HTMLElement>('#search-dialog')!
const searchBox = document.querySelector<HTMLInputElement>('#search-box')!
const searchPannel = document.querySelector<HTMLElement>('#search-pannel')!

const doSearch: inputHandler = debounce(async() => {
  while(searchPannel.firstChild) {
    searchPannel.removeChild(searchPannel.lastChild!)
  }
  const keyword = searchBox.value
  const searchResults = await requester.get<SearchResult[]>('/api/search', { keyword })
  searchResults.forEach(item => {
    const li = document.createElement('li')
    li.textContent = item.title
    li.setAttribute('data-path', item.file_path)
    li.onclick = (event) => {
      history.pushState({}, item.file_path, `/${item.file_path}`)
      searchModal.style.display = 'none'
      event.stopPropagation()
    }
    searchPannel.appendChild(li)
  })
}, 200, {
  leading: true,
  trailing: true
})


searchBtn.addEventListener('click', () => {
  searchModal.style.display = 'block'
})

searchModal.addEventListener('click', () => {
  searchModal.style.display = 'none'
})

document.addEventListener('keydown', (ev) => {
  if(ev.code === 'Escape' && searchModal.style.display === 'block') {
    searchModal.style.display = 'none'
  }
})

searchDialog.addEventListener('click', (ev) => {
  ev.stopPropagation()
})

searchBox.addEventListener('input', doSearch)
