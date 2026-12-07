const root = document.querySelector('html')!;
export default function (themeSwitcher: HTMLElement) {
  let theme = 'light'
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    theme = 'dark'
  }
  if (theme === 'dark') {
    root.className = 'dark'
  }
  themeSwitcher.addEventListener('click', () => {
    root.classList.toggle('dark')
  })
}