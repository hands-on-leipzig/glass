/**
 * Handshake between the handson.tools PWA and an app inside its iframe.
 * The parent posts `hello`. Until that arrives from an allowed origin, the app
 * behaves as a normal top-level page.
 *
 * Apps import this via `@hands-on/glass/shell`.
 */

export const SHELL_SOURCE = 'hands-on-shell'

const PARENTS = ['https://handson.tools']

const state = {
  embedded: false,
  standalone: false,
  parentOrigin: '',
}

export function shellState() {
  return { ...state }
}

export function isShellHello(data) {
  return !!data && data.source === SHELL_SOURCE && data.type === 'hello'
}

function isAllowedParent(origin) {
  if (PARENTS.includes(origin)) return true
  try {
    const url = new URL(origin)
    return url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
  } catch {
    return false
  }
}

export function listenForShell() {
  if (typeof window === 'undefined' || window.__handsOnShellListening) return
  window.__handsOnShellListening = true
  window.addEventListener('message', (event) => {
    if (window.parent === window) return
    if (event.source !== window.parent) return
    if (!isAllowedParent(event.origin)) return
    if (!isShellHello(event.data)) return
    state.embedded = true
    state.standalone = !!event.data.standalone
    state.parentOrigin = event.origin
    window.dispatchEvent(new CustomEvent('hands-on-shell-hello', { detail: shellState() }))
  })
  if (window.parent !== window) {
    window.parent.postMessage({ source: SHELL_SOURCE, type: 'ready' }, '*')
  }
}

function post(type, extra) {
  if (!state.embedded || !state.parentOrigin) return false
  window.parent.postMessage({ source: SHELL_SOURCE, type, ...extra }, state.parentOrigin)
  return true
}

/** Ask the shell to show another Hands-on app. Returns false when this page is not embedded. */
export function navigateShell(url) {
  if (!url) return false
  return post('navigate', { url: String(url) })
}

/** Ask the shell to open this URL in the normal browser. */
export function openExternal(url) {
  if (!url) return false
  return post('open-external', { url: String(url) })
}

/** Ask the shell to show a notification. The shell owns the permission. */
export function notifyShell({ title = '', body = '', url = '' } = {}) {
  return post('notify', { title, body, url })
}

/**
 * Where a feature should run. Unknown features stay in the shell.
 * `local` means this page is not embedded, so it runs as the desktop app.
 */
export function shellPlacement(map, feature, embedded = state.embedded) {
  if (!embedded) return 'local'
  return map && map[feature] === 'external' ? 'external' : 'in-shell'
}
