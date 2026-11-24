/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import { $ } from 'select-dom'

/**
 * Selector matching X's control for a post that IS bookmarked.
 * - legacy frontend: `data-testid="removeBookmark"` only exists when bookmarked.
 * - new frontend: the bookmark button is always rendered; its `aria-pressed`
 *   is "true" only when bookmarked (never match "false", or we'd add one).
 */
const BOOKMARKED_SELECTOR = [
  '[data-testid="removeBookmark"]',
  '[data-engagement-action="bookmark"] button[aria-pressed="true"]',
].join(', ')

/**
 * Clicks X's own "Remove from Bookmarks" button for the post the given
 * harvest button belongs to, if that post is currently bookmarked.
 *
 * X only renders `[data-testid="removeBookmark"]` when the post is
 * bookmarked (it's `[data-testid="bookmark"]` otherwise), so its presence
 * doubles as the "is this post bookmarked" check.
 *
 * @param button A harvester button element (`.harvester`).
 * @returns `true` if the bookmark button was found and clicked, `false`
 * otherwise (not bookmarked, or the post couldn't be located).
 */
export const removeBookmarkFromHarvesterButton = (
  button: HTMLElement
): boolean => {
  try {
    // X's action bar markup varies (role="group", `.@container`, ...), so
    // walk up from the button and take the nearest ancestor that contains the
    // remove-bookmark control, stopping at the post's <article>.
    let removeBookmarkButton: HTMLElement | undefined
    for (
      let node = button.parentElement;
      node && node !== document.body && !removeBookmarkButton;
      node = node.tagName === 'ARTICLE' ? null : node.parentElement
    ) {
      removeBookmarkButton = $<HTMLElement>(BOOKMARKED_SELECTOR, node)
    }
    if (!removeBookmarkButton) return false

    removeBookmarkButton.click()
    return true
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error)
    return false
  }
}
