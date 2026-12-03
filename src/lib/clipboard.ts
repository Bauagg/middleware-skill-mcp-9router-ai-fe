/**
 * Copies text. navigator.clipboard only exists on https or localhost, so a middleware opened over
 * plain http on a server falls back to the old selection-based copy.
 */
export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }
  const el = document.createElement('textarea')
  el.value = text
  el.setAttribute('readonly', '')
  el.style.position = 'fixed'
  el.style.opacity = '0'
  document.body.appendChild(el)
  el.select()
  try {
    if (!document.execCommand('copy')) throw new Error('Browser menolak menyalin')
  } finally {
    el.remove()
  }
}
