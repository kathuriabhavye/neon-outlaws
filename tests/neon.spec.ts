import { expect, test, type Page } from '@playwright/test'

const open = async (page: Page, path: string, heading: RegExp) => {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
}

test('search options preserve keyboard focus and route changes focus the main content', async ({ page, isMobile }) => {
  await open(page, '/', /Neon Outlaws/i)
  const trigger = page.getByRole('button', { name: 'Global search' })
  const search = page.getByRole('combobox', { name: 'Search the site' })
  await trigger.focus()
  await trigger.press('Enter')
  await expect(search).toBeFocused()
  await search.fill('edition')
  await search.press('ArrowDown')
  await expect(search).toBeFocused()
  await expect(page.getByRole('option', { selected: true })).toContainText('Deluxe Edition')
  await search.press('Shift+Tab')
  await expect(page.getByRole('button', { name: 'Close dialog' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()

  await trigger.press('Enter')
  await search.fill('edition')
  if (isMobile) await page.getByRole('option', { name: /Deluxe Edition/ }).tap()
  else {
    await search.press('ArrowDown')
    await search.press('Enter')
  }
  await expect(page.getByRole('heading', { name: 'Deluxe Edition', level: 1 })).toBeVisible()
  await expect(page.getByRole('main')).toBeFocused()
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible()
})

test('homepage artwork is preloaded only on a direct home entry', async ({ page }) => {
  const heroRequests: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/art/hero.webp') heroRequests.push(request.url())
  })
  await open(page, '/news/patch-104', /Garage notes/i)
  const preload = page.locator('link[rel=preload][href="/art/hero.webp"]')
  await expect(preload).toHaveCount(0)
  expect(heroRequests).toHaveLength(0)

  await open(page, '/', /Neon Outlaws/i)
  await expect(preload).toHaveCount(1)
  await expect.poll(() => heroRequests.length).toBe(1)
})

test('catalogue filters survive browser history, reloads and opening details', async ({ page }) => {
  await open(page, '/store', /The outpost/i)
  await page.getByRole('button', { name: 'Game editions' }).click()
  const storeSearch = page.getByRole('searchbox', { name: 'Search the store' })
  await storeSearch.pressSequentially('edition')
  await expect(storeSearch).toHaveValue('edition')
  const sort = page.getByRole('combobox', { name: 'Sort', exact: true })
  await sort.selectOption('Price high to low')
  await expect(page.locator('.store-grid h2').first()).toContainText('Collector’s Edition')
  await expect(page.getByRole('status').filter({ hasText: '3 results' })).toBeVisible()
  const filteredStore = page.url()

  await page.getByRole('link', { name: 'View Deluxe Edition' }).click()
  await expect(page.getByRole('heading', { name: 'Deluxe Edition', level: 1 })).toBeVisible()
  await expect(page).toHaveURL(/\/store\/deluxe$/)
  await page.reload()
  await page.getByRole('link', { name: 'Back to the outpost' }).click()
  await expect(page).toHaveURL(filteredStore)
  await expect(storeSearch).toHaveValue('edition')
  await expect(sort).toHaveValue('Price high to low')
  await expect(page.getByRole('button', { name: 'Game editions' })).toHaveAttribute('aria-pressed', 'true')

  await open(page, '/news?category=patch-notes&q=garage', /Solara dispatch/i)
  await expect(page.getByRole('status').filter({ hasText: '1 result' })).toBeVisible()
  const story = page.getByRole('link', { name: /Garage notes/ })
  await story.click()
  await expect(page.getByRole('heading', { name: /Garage notes/, level: 1 })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('searchbox', { name: 'Search news' })).toHaveValue('garage')
  await story.click()
  await page.getByRole('link', { name: 'All dispatches' }).click()
  await expect(page.getByRole('button', { name: 'Patch notes' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page).toHaveURL(/\/news$/)
  await expect(page.getByRole('status').filter({ hasText: '4 results' })).toBeVisible()

  await open(page, '/vehicles?category=sports-cars&sort=price-low-to-high&q=sports', /The garage/i)
  await expect(page.locator('.inventory-grid h2').first()).toHaveText('Kestrel RS')
  const filteredGarage = page.url()
  await page.getByRole('button', { name: 'View Kestrel RS' }).click()
  await expect(page.getByRole('dialog', { name: 'Kestrel RS' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('dialog', { name: 'Kestrel RS' })).toBeVisible()
  await page.getByRole('button', { name: 'Close dialog' }).click()
  await expect(page).toHaveURL(filteredGarage)
  await expect(page.getByRole('searchbox', { name: 'Search vehicles' })).toHaveValue('sports')
  await expect(sort).toHaveValue('Price low to high')
  await expect(page.getByRole('button', { name: 'Sports cars', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page).toHaveURL(/\/vehicles$/)
  await expect(page.getByRole('status').filter({ hasText: '8 results' })).toBeVisible()
})

test('main routes render without errors, failed assets or horizontal overflow', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
  })
  const pages: [string, RegExp][] = [
    ['/', /Neon Outlaws/i],
    ['/world', /Welcome to Solara Bay/i],
    ['/characters', /The people after dark/i],
    ['/vehicles', /The garage/i],
    ['/missions', /Pick your next job/i],
    ['/media', /Solara on film/i],
    ['/news', /Solara dispatch/i],
    ['/news/patch-104', /Garage notes/i],
    ['/store', /The outpost/i],
    ['/store/standard', /Standard Edition/i],
    ['/profile', /Your after-hours record/i],
    ['/cart', /Your haul/i],
    ['/wishlist', /Saved for later/i],
    ['/checkout', /Review your order/i],
    ['/community', /Community/i],
    ['/privacy', /Privacy/i],
    ['/terms', /Terms/i],
    ['/off-the-map', /Signal lost/i],
  ]
  for (const [path, heading] of pages) {
    await open(page, path, heading)
    await page.locator('img').evaluateAll(async (images: HTMLImageElement[]) => {
      images.forEach((image) => {
        image.loading = 'eager'
      })
      await Promise.all(images.map((image) => image.decode()))
    })
    expect(
      (await page.evaluate(() => document.documentElement.scrollWidth)) <= (page.viewportSize()?.width ?? 0),
      'horizontal overflow on ' + path,
    ).toBe(true)
  }
  expect(errors).toEqual([])
})

test('navigation, map, dossiers, trailer and media loop', async ({ page, isMobile }) => {
  await open(page, '/', /Neon Outlaws/i)
  await page.getByRole('button', { name: 'Watch trailer' }).click()
  const video = page.locator('video')
  await expect(video).toBeVisible()
  await expect.poll(() => video.evaluate((el) => (el as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(video).toHaveCount(0)
  await page.getByRole('button', { name: 'Set wanted level 5' }).click()
  await expect(page.getByText('State of emergency')).toBeVisible()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  if (isMobile) {
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page
      .getByRole('navigation', { name: 'Mobile navigation' })
      .getByRole('link', { name: 'The World' })
      .click()
  } else {
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'The World' })
      .click()
  }
  await page.getByRole('button', { name: 'Zoom in' }).click()
  await page.getByRole('button', { name: 'Reset zoom' }).click()
  await page.getByRole('button', { name: 'Wilds' }).click()
  await expect(page.getByRole('heading', { name: 'Ghostwater Marsh' })).toBeVisible()
  await page.getByRole('button', { name: '3D terrain' }).click()
  await expect(page.getByRole('img', { name: /Interactive 3D model/ })).toBeVisible()
  const terrain = page.getByRole('button', { name: 'Rotate right' })
  await expect(terrain.or(page.getByText(/terrain view needs WebGL/i))).toBeVisible()
  if (await terrain.isVisible()) await terrain.click()
  await open(page, '/characters', /The people after dark/i)
  await page.getByRole('button', { name: /Marcus Vale/ }).click()
  await expect(page.getByRole('heading', { name: 'Marcus Vale' })).toBeVisible()
  await page.getByRole('button', { name: 'Full dossier' }).click()
  await expect(page.getByRole('dialog', { name: /Marcus Vale/ })).toContainText('Guest List')
  await page.getByRole('button', { name: 'Close dialog' }).click()
  await open(page, '/media', /Solara on film/i)
  await page.getByRole('button', { name: 'Characters', exact: true }).click()
  await page.getByRole('button', { name: 'View Luna Reyes' }).click()
  await page.getByRole('button', { name: 'Next image' }).press('ArrowRight')
  await expect(page.getByRole('dialog', { name: 'Marcus Vale' })).toBeVisible()
  await page.getByRole('button', { name: 'Previous image' }).click()
  await expect(page.getByRole('dialog', { name: 'Luna Reyes' })).toBeVisible()
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await page.getByRole('button', { name: 'Toggle image fullscreen' }).click()
    await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true)
    await page.getByRole('button', { name: 'Toggle image fullscreen' }).click()
    await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false)
  }
})

test('global search, garage filtering, comparison and saved collection', async ({ page }) => {
  await open(page, '/', /Neon Outlaws/i)
  await page.keyboard.press('Control+k')
  const search = page.getByRole('combobox', { name: 'Search the site' })
  await expect(search).toBeFocused()
  await search.fill('diavolo')
  await search.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Diavolo R' })).toContainText('224 mph')
  await page.getByRole('button', { name: 'Add to garage' }).click()
  await page.getByRole('button', { name: 'Close dialog' }).click()
  await page.getByRole('button', { name: 'Favourite Diavolo R' }).click()
  await page.getByRole('button', { name: 'Compare Diavolo R' }).click()
  await page.getByRole('button', { name: 'Compare Stratos GT' }).click()
  await page.getByRole('button', { name: 'Compare vehicles', exact: true }).click()
  await expect(page.getByRole('table')).toContainText('Stratos GT')
  await expect(page.getByRole('table')).toContainText('224 mph')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Sports cars', exact: true }).click()
  await page.getByRole('searchbox', { name: 'Search vehicles' }).fill('kestrel')
  await expect(page.getByRole('heading', { name: 'Kestrel RS' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Stratos GT' })).toHaveCount(0)
  await open(page, '/profile', /Your after-hours record/i)
  await page.getByRole('button', { name: 'Collection' }).click()
  await expect(page.getByRole('link', { name: 'Diavolo R' })).toHaveCount(2)
})

test('vehicle comparison shares a direct link and fits a compact screen', async ({ page, context, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 800 })
  await open(page, '/vehicles', /The garage/i)

  for (const name of ['Diavolo R', 'Stratos GT', 'Hellion SS']) {
    await page.getByRole('button', { name: 'Compare ' + name }).click()
  }
  const fourth = page.getByRole('button', { name: 'Compare Nightjar 900' })
  await fourth.click()
  await expect(fourth).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByRole('status').filter({ hasText: 'Compare up to three vehicles' })).toBeVisible()
  await page.getByRole('button', { name: 'Sports cars', exact: true }).click()
  await page.getByRole('button', { name: 'Compare vehicles', exact: true }).click()

  const dialog = page.getByRole('dialog', { name: 'Vehicle comparison' })
  const table = dialog.getByRole('table', { name: 'Vehicle specifications' })
  await expect(table.getByRole('columnheader', { name: 'Hellion SS' })).toBeVisible()
  await expect(table.getByRole('cell', { name: /224 mph.*highest/ })).toBeVisible()
  expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  expect(await table.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)

  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(page.url()).origin })
  await dialog.getByRole('button', { name: 'Copy comparison link' }).click()
  await expect(dialog.getByRole('status')).toHaveText('Link copied')
  const shared = new URL(await page.evaluate(() => navigator.clipboard.readText()))
  expect(shared.pathname).toBe('/vehicles')
  expect(Object.fromEntries(shared.searchParams)).toEqual({
    compare: 'diavolo,stratos,hellion',
    view: 'comparison',
  })

  await page.reload()
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Close dialog' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Sports cars', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('3 selected', { exact: true })).toBeVisible()

  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) },
    })
  })
  await page.goto(shared.href)
  await expect(dialog.getByRole('columnheader', { name: 'Diavolo R' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Copy comparison link' }).click()
  const link = dialog.getByRole('textbox', { name: 'Comparison link' })
  await expect(link).toHaveValue(shared.href)
  await expect(link).toBeFocused()

  const malformed = new URL(shared)
  malformed.searchParams.set('compare', 'diavolo,unknown,diavolo,stratos,hellion,nightjar')
  await page.goto(malformed.href)
  await expect(table.getByRole('columnheader', { name: 'Diavolo R' })).toHaveCount(1)
  await expect(table.getByRole('columnheader', { name: 'Hellion SS' })).toBeVisible()
  await expect(table.getByRole('columnheader', { name: 'Nightjar 900' })).toHaveCount(0)
})

test('mission prerequisites and XP, appearance, identity, radio and newsletter persist appropriately', async ({
  page,
  isMobile,
}) => {
  await open(page, '/missions?mission=glass-house', /Pick your next job/i)
  await expect(page.getByRole('button', { name: 'Mission locked' })).toBeDisabled()
  await page.getByRole('button', { name: /First Light/ }).click()
  await page.getByRole('button', { name: 'Mark as completed' }).click()
  await page.getByRole('button', { name: /The Glass House/ }).click()
  await page.getByRole('button', { name: 'Mark as completed' }).click()
  await open(page, '/profile', /Your after-hours record/i)
  await expect(page.getByText('Level 3 · 1200 XP')).toBeVisible()
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await page.getByRole('textbox', { name: 'Username' }).fill('Neon Pilot')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByRole('button', { name: 'Set avatar to Kai Mercer' }).click()
  await page.getByRole('button', { name: 'Day', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'day')
  await page.getByRole('button', { name: 'Enable audio' }).click()
  await expect(page.getByRole('button', { name: 'Mute audio', exact: true })).toBeVisible()
  await page.getByRole('slider', { name: /Volume/ }).fill('17')
  await page.getByRole('textbox', { name: 'Email address' }).fill('neon@example.test')
  await page.getByRole('button', { name: 'Sign up' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Neon Pilot' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Player avatar' })).toHaveAttribute('src', /kai\.webp/)
  await expect(page.getByText('You’re on the demo list.', { exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'day')
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await expect(page.getByRole('slider', { name: /Volume/ })).toHaveValue('17')
  await expect(page.getByRole('button', { name: 'Enable audio', exact: true })).toBeVisible()
  if (!isMobile) await expect(page.getByRole('button', { name: 'Enable ambient audio' })).toBeVisible()
})

test('news filtering and store wishlist, cart, removal and demo checkout', async ({ page }) => {
  await open(page, '/news', /Solara dispatch/i)
  await page.getByRole('button', { name: 'Patch notes' }).click()
  await page.getByRole('searchbox', { name: 'Search news' }).fill('garage')
  await page.getByRole('link', { name: /Garage notes/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Garage notes 1.0.4' })).toBeVisible()
  await open(page, '/store', /The outpost/i)
  await page.getByRole('searchbox', { name: 'Search the store' }).fill('deluxe')
  await page.getByRole('button', { name: 'Wishlist Deluxe Edition' }).click()
  await page.getByRole('button', { name: 'Add Deluxe Edition to cart' }).click()
  await open(page, '/wishlist', /Saved for later/i)
  await expect(page.getByRole('heading', { name: 'Deluxe Edition' })).toBeVisible()
  await open(page, '/store/cap', /Solara Club Cap/i)
  await page.getByRole('button', { name: 'Add Solara Club Cap to cart' }).click()
  await open(page, '/cart', /Your haul/i)
  await page.getByRole('button', { name: 'Increase Deluxe Edition quantity' }).click()
  await page.getByRole('button', { name: 'Remove Solara Club Cap' }).click()
  await expect(page.getByRole('button', { name: 'Keep item' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Remove Solara Club Cap' })).toBeFocused()
  await page.getByRole('button', { name: 'Remove Solara Club Cap' }).click()
  await page.getByRole('button', { name: 'Remove item' }).click()
  await page.reload()
  await expect(page.getByLabel('Deluxe Edition quantity', { exact: true })).toHaveText('2')
  await expect(page.getByRole('heading', { name: 'Solara Club Cap' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Demo checkout' }).click()
  await page.getByRole('button', { name: 'Place demo order' }).click()
  await expect(page.getByRole('button', { name: 'Keep reviewing' })).toBeFocused()
  await page.getByRole('button', { name: 'Confirm order' }).click()
  await expect(page).toHaveURL(/\/order\/SB-/)
  await expect(page.getByRole('heading', { name: 'You’re on the list.' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'You’re on the list.' })).toBeVisible()
  await expect(page.getByText('$159.98', { exact: true })).toHaveCount(2)
  await open(page, '/cart', /Your haul/i)
  await expect(page.getByRole('heading', { name: 'Your cart is empty' })).toBeVisible()
})
test('responsive widths and motion-enabled intro and scroll', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const widths = isMobile ? [320, 390] : [768, 1024, 1440, 1920]
  for (const width of widths) {
    await page.setViewportSize({ width, height: 850 })
    for (const path of ['/world', '/media', '/vehicles', '/profile']) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + ' at ' + width,
      ).toBeLessThanOrEqual(width)
    }
  }
  await open(page, '/', /Neon Outlaws/i)
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('solara-intro'))).toBe('1')
  await expect(page.locator('.loading-screen')).toHaveCount(0)
  await page.getByRole('link', { name: 'Scroll to explore' }).click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(200)
  await expect(page.locator('.site-header')).toHaveClass(/solid/)
  await page.getByRole('button', { name: 'Back to top' }).click()
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0)
})
test('temporary CI deployment protection test', async () => {
  expect(1).toBe(2)
})