/*
 * Ported from "X/Twitter Media Tab Default to Photos" v3.4 by Komica (CC0-1.0)
 * https://greasyfork.org/en/scripts/591439-x-twitter-media-tab-default-to-photos
 *
 * Clicking the "Media" tab on a profile opens /{user}/media?filter=photo
 * instead of the mixed media grid. Runs in the MAIN world (inject.js) at
 * document_start so it can drive X's router through history + popstate.
 */

const MEDIA_LABELS = new Set([
  '媒體',
  '影片',
  '相片',
  '媒体',
  '视频',
  '照片',
  'media',
  'video',
  'videos',
  'photo',
  'photos',
  'メディア',
  '動画',
  '画像',
  '写真',
])

const RESERVED_PATHS = new Set([
  'home',
  'explore',
  'notifications',
  'messages',
  'i',
  'search',
  'settings',
  'compose',
  'intent',
  'hashtag',
  'jobs',
  'grok',
  'tos',
  'privacy',
  'login',
  'logout',
  'account',
  'communities',
  'lists',
  'bookmarks',
  'premium',
  'verified-choose',
])

const NON_TAB_SUBPATHS = new Set([
  'status',
  'followers',
  'following',
  'verified_followers',
  'followers_you_follow',
  'lists',
  'topics',
])

const TAB_SELECTOR = 'button[role="tab"], a[role="tab"]'

let pendingNavAt = 0

const getElement = (target: EventTarget | null): Element | null =>
  target instanceof Element
    ? target
    : target instanceof Node
      ? target.parentElement
      : null

const findTab = (e: Event) =>
  getElement(e.target)?.closest(TAB_SELECTOR) ?? null

const hasModifier = (e: MouseEvent) =>
  e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey

function getProfileUsername(): string | null {
  const segments = location.pathname.split('/').filter(Boolean)
  if (segments.length === 0 || segments.length > 2) return null

  const username = segments[0]
  if (!/^[a-zA-Z0-9_]+$/.test(username)) return null
  if (RESERVED_PATHS.has(username.toLowerCase())) return null
  if (segments[1] && NON_TAB_SUBPATHS.has(segments[1].toLowerCase()))
    return null

  return username
}

function getTabLabel(tab: Element): string {
  const clone = tab.cloneNode(true) as Element
  clone.querySelectorAll('[aria-hidden="true"], svg').forEach(el => el.remove())
  return (clone.textContent ?? '').trim().toLowerCase()
}

const isTabActive = (tab: Element) =>
  tab.getAttribute('aria-selected') === 'true' ||
  tab.hasAttribute('data-active')

function isMediaTab(tab: Element): boolean {
  if (tab.tagName === 'A') {
    const href = tab.getAttribute('href')
    if (!href) return false
    try {
      const url = new URL(href, location.origin)
      return (
        /^\/[a-zA-Z0-9_]+\/media\/?$/.test(url.pathname) &&
        !url.searchParams.has('filter')
      )
    } catch {
      return false
    }
  }

  return tab.tagName === 'BUTTON' && MEDIA_LABELS.has(getTabLabel(tab))
}

type RouterState = Record<string, unknown> & {
  key?: string
  __TSR_key?: string
  __TSR_index?: number
}

function createRouterState(isReplace: boolean): RouterState {
  const prev: RouterState =
    history.state && typeof history.state === 'object' ? history.state : {}
  const prevIndex = typeof prev.__TSR_index === 'number' ? prev.__TSR_index : 0
  const key = (Math.random().toString(36) + '00000000').slice(2, 10)

  if (isReplace) {
    return {
      ...prev,
      key: prev.key || key,
      __TSR_key: prev.__TSR_key || key,
      __TSR_index: prevIndex,
    }
  }

  return { key, __TSR_key: key, __TSR_index: prevIndex + 1 }
}

document.addEventListener(
  'pointerdown',
  e => {
    if (hasModifier(e)) {
      pendingNavAt = 0
      return
    }

    const tab = findTab(e)
    pendingNavAt =
      tab && getProfileUsername() && isMediaTab(tab) && !isTabActive(tab)
        ? Date.now()
        : 0
  },
  true
)

document.addEventListener(
  'click',
  e => {
    if (hasModifier(e)) return

    const tab = findTab(e)
    if (!tab) return

    const username = getProfileUsername()
    if (!username || !isMediaTab(tab)) return

    const wasUnselected = Date.now() - pendingNavAt < 1000
    pendingNavAt = 0

    if (isTabActive(tab) && !wasUnselected) return

    e.preventDefault()
    e.stopPropagation()
    e.stopImmediatePropagation()

    const targetPath = `/${username}/media`
    const newUrl = `${targetPath}?filter=photo`
    const isSamePath = location.pathname.replace(/\/$/, '') === targetPath
    const nextState = createRouterState(isSamePath)

    if (isSamePath) {
      history.replaceState(nextState, '', newUrl)
    } else {
      history.pushState(nextState, '', newUrl)
    }

    window.dispatchEvent(new PopStateEvent('popstate', { state: nextState }))
  },
  true
)

export {}
