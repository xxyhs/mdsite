let lastUrl = {
  pathname: location.pathname,
  search: location.search,
  hash: location.hash,
};

// 2. Core function: compare and dispatch events
function emitUrlEvents() {
  const current = {
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
  };

  const pathChanged =
    current.pathname !== lastUrl.pathname ||
    current.search !== lastUrl.search;
  const hashChanged = current.hash !== lastUrl.hash;


  if (pathChanged || hashChanged) {
    window.dispatchEvent(new CustomEvent('locationchange', { detail: { pathChanged, hashChanged } }));
  }

  lastUrl = current;
}




// 1. Monkey-patch history.pushState
const originalPushState = history.pushState.bind(history);
history.pushState = function(...args) {
  originalPushState(...args); // Call the native function
  emitUrlEvents();
};

// 2. Monkey-patch history.replaceState (optional but recommended)
const originalReplaceState = history.replaceState.bind(history);
history.replaceState = function(...args) {
  originalReplaceState(...args);
  emitUrlEvents();
};

// 3. Create a unified 'locationchange' event for browser Back/Forward buttons
window.addEventListener('popstate', emitUrlEvents);
