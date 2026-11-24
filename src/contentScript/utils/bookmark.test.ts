/**
 * @jest-environment jsdom
 */
import { removeBookmarkFromHarvesterButton } from './bookmark'

const makeActionBar = (): { actionBar: HTMLElement; button: HTMLElement } => {
  const actionBar = document.createElement('div')
  actionBar.setAttribute('role', 'group')

  const button = document.createElement('div')
  button.className = 'harvester'
  actionBar.appendChild(button)

  document.body.appendChild(actionBar)

  return { actionBar, button }
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('removeBookmarkFromHarvesterButton', () => {
  it('clicks the remove-bookmark button and returns true when the post is bookmarked', () => {
    const { actionBar, button } = makeActionBar()
    const removeBookmarkButton = document.createElement('div')
    removeBookmarkButton.setAttribute('data-testid', 'removeBookmark')
    const handleClick = jest.fn()
    removeBookmarkButton.addEventListener('click', handleClick)
    actionBar.appendChild(removeBookmarkButton)

    const result = removeBookmarkFromHarvesterButton(button)

    expect(result).toBe(true)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('does nothing and returns false when the post is not bookmarked', () => {
    const { actionBar, button } = makeActionBar()
    const bookmarkButton = document.createElement('div')
    bookmarkButton.setAttribute('data-testid', 'bookmark')
    const handleClick = jest.fn()
    bookmarkButton.addEventListener('click', handleClick)
    actionBar.appendChild(bookmarkButton)

    const result = removeBookmarkFromHarvesterButton(button)

    expect(result).toBe(false)
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('finds the remove-bookmark button when the action bar has no role="group"', () => {
    const article = document.createElement('article')
    const bar = document.createElement('div')
    bar.className = '@container'
    const button = document.createElement('div')
    button.className = 'harvester'
    const removeBookmarkButton = document.createElement('div')
    removeBookmarkButton.setAttribute('data-testid', 'removeBookmark')
    const handleClick = jest.fn()
    removeBookmarkButton.addEventListener('click', handleClick)
    bar.append(button, removeBookmarkButton)
    article.appendChild(bar)
    document.body.appendChild(article)

    expect(removeBookmarkFromHarvesterButton(button)).toBe(true)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  describe('new X frontend markup', () => {
    const setup = (pressed: 'true' | 'false') => {
      const bar = document.createElement('div')
      bar.innerHTML = `
        <div data-engagement-action="like"><button aria-pressed="false"></button></div>
        <span class="contents" data-engagement-action="bookmark">
          <button aria-label="bookmark" aria-pressed="${pressed}" type="button"></button>
        </span>
        <button data-engagement-action="share"></button>`
      const button = document.createElement('div')
      button.className = 'harvester'
      bar.appendChild(button)
      document.body.appendChild(bar)
      const bookmark = bar.querySelector<HTMLElement>(
        '[data-engagement-action="bookmark"] button'
      )!
      const handleClick = jest.fn()
      bookmark.addEventListener('click', handleClick)
      return { button, handleClick }
    }

    it('clicks the bookmark button when aria-pressed is true', () => {
      const { button, handleClick } = setup('true')

      expect(removeBookmarkFromHarvesterButton(button)).toBe(true)
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('never clicks the bookmark button when aria-pressed is false', () => {
      const { button, handleClick } = setup('false')

      expect(removeBookmarkFromHarvesterButton(button)).toBe(false)
      expect(handleClick).not.toHaveBeenCalled()
    })
  })

  it('does not click a bookmark button belonging to another post', () => {
    const other = document.createElement('article')
    const otherRemove = document.createElement('div')
    otherRemove.setAttribute('data-testid', 'removeBookmark')
    const otherClick = jest.fn()
    otherRemove.addEventListener('click', otherClick)
    other.appendChild(otherRemove)
    const article = document.createElement('article')
    const button = document.createElement('div')
    button.className = 'harvester'
    article.appendChild(button)
    document.body.append(other, article)

    expect(removeBookmarkFromHarvesterButton(button)).toBe(false)
    expect(otherClick).not.toHaveBeenCalled()
  })

  it('returns false without throwing when there is no action bar ancestor', () => {
    const button = document.createElement('div')
    button.className = 'harvester'
    document.body.appendChild(button)

    expect(() => removeBookmarkFromHarvesterButton(button)).not.toThrow()
    expect(removeBookmarkFromHarvesterButton(button)).toBe(false)
  })
})
