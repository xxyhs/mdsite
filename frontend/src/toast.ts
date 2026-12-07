export default function showToast(content: string, duration: number = 3000): void {
  let toast = document.getElementById("toast")
  if (toast == null) {
    toast = document.createElement("div")
    toast.setAttribute("id", "toast")
    toast.setAttribute("class", "toast-layout")
    document.body.appendChild(toast)
    showToast(content, duration)
    return
  }
  var toastItem = document.createElement("div")
  toastItem.setAttribute("class", "toast")
  toastItem.innerHTML = '<div class="content">' + content + '</div>'
  setTimeout(function () {
    toastItem.setAttribute('class', 'toast hide-toast')
  }, duration)
  toastItem.onanimationend = function (evt) {
    if (evt.animationName === 'toast-out') {
      toastItem.remove()
    }
  }
  toast.appendChild(toastItem)
}