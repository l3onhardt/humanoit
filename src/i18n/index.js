import chinese from './zh-CN.json' with {type:'json'}

const languages = new Map([
  ['en', {name:'English', messages:{}}],
  ['zh-CN', {name:'简体中文', messages:chinese}]
])
const preference = 'humanoit.language'

export function preferredLanguage(saved, browserLanguage) {
  if (languages.has(saved)) return saved
  return /^zh(?:-|$)/i.test(browserLanguage) ? 'zh-CN' : 'en'
}

function initialLanguage() {
  let saved
  try { saved = localStorage.getItem(preference) } catch {}
  return preferredLanguage(saved, globalThis.navigator?.language)
}

let language = initialLanguage()

const patterns = [
  [/^Version ([\d.]+)$/, 'Version {1}'],
  [/^([\d.]+) MB installer \+ up to (\d+) MB of editor files after approval$/, '{1} MB installer + up to {2} MB of editor files after approval'],
  [/^([\d.]+) MB installer · keeps existing packages$/, '{1} MB installer · keeps existing packages'],
  [/^Up to ([\d.]+ [MK]B) of editor files$/, 'Up to {1} of editor files'],
  [/^(\d+) pinned · (\d+) auto$/, '{1} pinned · {2} auto'],
  [/^(\d+) pinned$/, '{1} pinned'],
  [/^Mode (\d+)$/, 'Mode {1}'],
  [/^Reset to last save · (.+)$/, 'Reset to last save · {1}'],
  [/^Save changes to “(.+)” before continuing\?$/, 'Save changes to “{1}” before continuing?'],
  [/^Local connection · Port (\d+)$/, 'Local connection · Port {1}']
]

// Match complete messages. New labels from upstream fall back to English.
export function translate(text, locale = language) {
  const messages = languages.get(locale)?.messages
  if (!messages || locale === 'en' || typeof text !== 'string') return text
  const key = text.trim()
  if (Object.hasOwn(messages, key)) return text.replace(key, () => messages[key])
  const action = /^(Reset|Increase|Decrease|Pin|Release) (.+)$/.exec(key)
  if (action && Object.hasOwn(messages, action[1]) && Object.hasOwn(messages, action[2])) {
    return messages[action[1]] + messages[action[2]]
  }
  const value = /^(.+) value$/.exec(key)
  if (value && messages.value && Object.hasOwn(messages, value[1])) return messages[value[1]] + messages.value
  for (const [pattern, template] of patterns) {
    const match = pattern.exec(key)
    if (match && messages[template]) return messages[template].replace(/\{(\d+)\}/g, (_, i) => match[i])
  }
  return text
}

// Avoid rewriting translated text on each animation frame or connection poll.
export function updateLabel(element, source) {
  const original = originals.get(element.firstChild)?.text
  if (element.textContent !== (original?.source === source ? original.display : source)) {
    element.textContent = source
  }
}

export function languagePicker() {
  const picker = document.createElement('select')
  picker.className = 'language-picker'
  picker.translate = false
  picker.setAttribute('aria-label', 'Language / 语言')
  for (const [id, {name}] of languages) picker.add(new Option(name, id))
  picker.value = language
  picker.onchange = () => {
    language = picker.value
    try { localStorage.setItem(preference, language) } catch {}
    applyLanguage()
  }
  return picker
}

// Store the source per node, since different labels can share a translation.
// Only write text and display attributes, never values, IDs or HTML.
const originals = new WeakMap()
const attributes = ['aria-label', 'placeholder', 'title']
const skip = [
  '[translate=no]', '[contenteditable]', 'pre', 'code', 'textarea', 'script', 'style',
  'canvas', 'option:not([value])', '.pg-picker-mount', '.pg-project-tab-name',
  '.pg-project-option', '.pg-welcome-project-icon', '.compare-box',
  '.eye-saved', '.toast', '.pg-project-error'
].join(',')

function localize(node, key, current, write) {
  const previous = originals.get(node)?.[key]
  if (!previous && (language === 'en' || !/[a-z]/i.test(current))) return
  const source = previous?.display === current ? previous.source : current
  const display = translate(source)
  if (display !== source) {
    if (!originals.has(node)) originals.set(node, {})
    originals.get(node)[key] = {source, display}
  } else if (previous) {
    delete originals.get(node)[key]
  }
  if (display !== current) write(display)
}

function attribute(element, key) {
  if (!element.hasAttribute(key)) return
  localize(element, key, element.getAttribute(key), value => element.setAttribute(key, value))
}

function update(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    localize(node, 'text', node.data, value => { node.data = value })
    return
  }
  if (node.nodeType !== Node.ELEMENT_NODE || node.matches(skip)) return
  for (const key of attributes) attribute(node, key)
  for (const child of node.childNodes) update(child)
}

function applyLanguage() {
  document.documentElement.lang = language
  for (const picker of document.querySelectorAll('.language-picker')) picker.value = language
  update(document.body)
  for (const search of document.querySelectorAll('.settings-rail input, .field-filter input, .pg-welcome-search input, .library-filters input')) {
    if (search.value) search.dispatchEvent(new Event('input'))
  }
}

export function startLocalization() {
  applyLanguage()
  // Panels are mounted lazily and can be detached and reused across switches.
  const observer = new MutationObserver(records => {
    for (const record of records) {
      const target = record.target
      if (!target.isConnected) continue
      if (record.type === 'childList' && !record.addedNodes.length) continue
      const element = target.nodeType === Node.TEXT_NODE ? target.parentElement : target
      if (element.closest(skip)) continue
      if (record.type === 'childList') {
        for (const child of record.addedNodes) if (child.isConnected) update(child)
      } else if (record.type === 'attributes') {
        attribute(target, record.attributeName)
      } else update(target)
    }
  })
  observer.observe(document.body, {
    subtree:true, childList:true, characterData:true, attributeFilter:attributes
  })
}
