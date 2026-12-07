// Nav Collapse
const navCollapseBtn = document.querySelector<HTMLElement>('#nav-fold-btn')!
navCollapseBtn.addEventListener('click', () => {
  document.querySelector('#app>.left-nav')?.classList.toggle('collapse')
})