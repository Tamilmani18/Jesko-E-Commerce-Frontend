// little helpers

export function shortHash(obj) {
  try {
    const s = JSON.stringify(obj)
    return btoa(unescape(encodeURIComponent(s))).slice(0, 12)
  } catch {
    return String(Math.random()).slice(2, 8)
  }
}
