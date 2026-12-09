import { test, expect, type Page } from '@playwright/test'

/** 打开首页并等待 hash 路由规范化到 #/home。 */
async function openHome(page: Page) {
  await page.goto('/')
  await expect(page).toHaveURL(/#\/home$/)
}

/** 通过首页右栏绑定桌台并进入点餐视图。 */
async function bindTableAndEnterMenu(page: Page, table = 'A08') {
  await page.getByRole('button', { name: new RegExp(table) }).first().click()
  await page.getByRole('button', { name: /进入点餐|Enter/ }).click()
  await expect(page).toHaveURL(/#\/menu$/)
}

/** 从点餐页经欢迎页返回首页（保留内存态，如售罄状态）。 */
async function backToHome(page: Page) {
  await page.goBack()
  await expect(page).toHaveURL(/#\/welcome$/)
  await page.goBack()
  await expect(page).toHaveURL(/#\/home$/)
}

/** 打开演示控制台并切换指定菜品的售罄状态。 */
async function toggleSoldOut(page: Page, dishNames: string[]) {
  await page.getByRole('button', { name: '演示控制台' }).click()
  const consoleDialog = page.getByRole('dialog', { name: '演示控制台' })
  await expect(consoleDialog).toBeVisible()
  for (const name of dishNames) {
    await consoleDialog.getByRole('button', { name }).click()
  }
  await consoleDialog.getByRole('button', { name: '完成设置' }).click()
  await expect(consoleDialog).toBeHidden()
}

const homeRecommend = (page: Page) => page.getByRole('region', { name: '今日推荐' })
const recommendCards = (page: Page) => homeRecommend(page).getByRole('button', { name: /^推荐菜 / })

/** 检查页面本身没有横向滚动（仅推荐卡容器横滑）。 */
async function expectNoPageHorizontalOverflow(page: Page) {
  const noOverflow = await page.evaluate(() => {
    const doc = document.documentElement
    return Math.max(doc.scrollWidth, document.body.scrollWidth) <= window.innerWidth
  })
  expect(noOverflow).toBe(true)
}

test.describe('首页第一屏推荐菜 - E2E 验收测试', () => {
  test('REQ-001/REQ-003: 固定展示 4 道招牌菜，含名称、价格与角标', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await openHome(page)

    const region = homeRecommend(page)
    await expect(region.getByRole('heading', { name: '今日推荐' })).toBeVisible()
    await expect(region.getByText('四道招牌，绑定桌台后即可点选')).toBeVisible()

    const cards = recommendCards(page)
    await expect(cards).toHaveCount(4)
    await expect(cards.nth(0)).toHaveAccessibleName('推荐菜 鎏金番茄鸳鸯锅，¥68.00 起')
    await expect(cards.nth(1)).toHaveAccessibleName('推荐菜 琥珀嫩牛肉，¥42.00 起')
    await expect(cards.nth(2)).toHaveAccessibleName('推荐菜 鲜虾滑，¥39.00 起')
    await expect(cards.nth(3)).toHaveAccessibleName('推荐菜 田园蔬菜拼盘，¥28.00 起')

    await expect(cards.nth(0).getByText('人气 No.1')).toBeVisible()
    await expect(cards.nth(1).getByText('主厨推荐')).toBeVisible()
    await expect(cards.nth(2).getByText('新品')).toBeVisible()
    // p7 无角标：不渲染角标，也不占位
    await expect(cards.nth(3).getByText('人气 No.1')).toHaveCount(0)
    await expect(cards.nth(3).getByText('主厨推荐')).toHaveCount(0)
    await expect(cards.nth(3).getByText('新品')).toHaveCount(0)

    // 桌面 1440：一行 4 列
    const columns = await region
      .locator('ul')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length)
    expect(columns).toBe(4)
    await expectNoPageHorizontalOverflow(page)
  })

  test('REQ-002: 1440×900 与 375×667 首屏可见模块标题与首卡（中文）', async ({ page }) => {
    await openHome(page)

    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 375, height: 667 },
    ]) {
      await page.setViewportSize(viewport)
      await expect(homeRecommend(page).getByRole('heading', { name: '今日推荐' })).toBeInViewport({ ratio: 0.5 })
      await expect(recommendCards(page).first()).toBeInViewport({ ratio: 0.5 })
    }
  })

  test('REQ-007: 英文环境下首屏可见推荐模块与首卡（1440×900 / 375×667）', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('i18nextLng', 'en')
    })

    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 375, height: 667 },
    ]) {
      await page.setViewportSize(viewport)
      await page.goto('/')
      const region = page.getByRole('region', { name: "Today's Picks" })
      const cards = region.getByRole('button', { name: /^Recommended dish / })
      await expect(cards).toHaveCount(4)
      await expect(region.getByRole('heading', { name: "Today's Picks" })).toBeInViewport({ ratio: 0.5 })
      await expect(cards.first()).toBeInViewport({ ratio: 0.5 })
      await expect(cards.first()).toHaveAccessibleName('Recommended dish Golden Tomato Dual-Flavor Pot, from ¥68.00')
      await expect(cards.first().getByText('Top Pick')).toBeVisible()
      await expectNoPageHorizontalOverflow(page)
    }
  })

  test('REQ-002/REQ-007: 375×667 移动端推荐卡容器横滑且页面无横向溢出', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await openHome(page)

    const list = homeRecommend(page).locator('ul')
    const scrollable = await list.evaluate((el) => el.scrollWidth > el.clientWidth + 1)
    expect(scrollable).toBe(true)
    await expectNoPageHorizontalOverflow(page)
  })

  test('REQ-004: 售罄菜品置灰、标注今日售罄且不可点击', async ({ page }) => {
    await openHome(page)
    await bindTableAndEnterMenu(page)
    await toggleSoldOut(page, ['琥珀嫩牛肉'])
    await backToHome(page)

    const card = page.getByRole('button', { name: /^推荐菜 琥珀嫩牛肉/ })
    await expect(card).toBeDisabled()
    await expect(card.getByText('今日售罄')).toBeVisible()
    // 原生 disabled 按钮不响应点击，不应打开桌台选择弹窗
    await card.click({ force: true })
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(/#\/home$/)
  })

  test('REQ-004: 4 道全部售罄仍保留模块标题与 4 张置灰卡', async ({ page }) => {
    await openHome(page)
    await bindTableAndEnterMenu(page)
    await toggleSoldOut(page, ['鎏金番茄鸳鸯锅', '琥珀嫩牛肉', '鲜虾滑', '田园蔬菜拼盘'])
    await backToHome(page)

    await expect(homeRecommend(page).getByRole('heading', { name: '今日推荐' })).toBeVisible()
    const cards = recommendCards(page)
    await expect(cards).toHaveCount(4)
    for (let index = 0; index < 4; index += 1) {
      await expect(cards.nth(index)).toBeDisabled()
      await expect(cards.nth(index).getByText('今日售罄')).toBeVisible()
    }
  })

  test('REQ-005/REQ-006: 点击推荐菜先选桌台，进入点餐页自动打开该菜规格弹窗', async ({ page }) => {
    await openHome(page)
    await page.getByRole('button', { name: /^推荐菜 琥珀嫩牛肉/ }).click()

    const tableDialog = page.getByRole('dialog')
    await expect(tableDialog.getByRole('heading', { name: '选择桌台，开始点餐' })).toBeVisible()
    await expect(tableDialog.getByText('已选「琥珀嫩牛肉」，请选择桌台继续。')).toBeVisible()
    for (const table of ['A08', 'B12', 'C06', 'D03']) {
      await expect(tableDialog.getByRole('button', { name: new RegExp(table) })).toBeVisible()
    }
    await tableDialog.getByRole('button', { name: /B12/ }).click()

    await expect(page).toHaveURL(/#\/welcome$/)
    await expect(page.getByText('B12 · 卡座')).toBeVisible()
    await page.getByRole('button', { name: '进入点餐' }).click()
    await expect(page).toHaveURL(/#\/menu$/)

    await expect(page.getByRole('dialog').getByRole('heading', { name: '琥珀嫩牛肉' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(/#\/menu$/)
    // 未自动加购：购物车为空
    await expect(page.getByText('这一锅，还差点心动')).toBeVisible()
  })

  test('REQ-005: 放弃桌台选择后停留在首页且未绑定桌台', async ({ page }) => {
    await openHome(page)

    await page.getByRole('button', { name: /^推荐菜 鲜虾滑/ }).click()
    let dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: '再看看' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(/#\/home$/)

    // 关闭按钮（X）同样只关闭弹窗，不绑定桌台
    await page.getByRole('button', { name: /^推荐菜 鲜虾滑/ }).click()
    dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: '关闭' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(/#\/home$/)
    await expect(page.getByRole('button', { name: /A08/ }).first()).toBeVisible()
  })

  test('REQ-007: 老人模式下移动端推荐模块可见、可横滑且无横向溢出', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await openHome(page)
    await bindTableAndEnterMenu(page)
    await page.getByRole('button', { name: '切换至老人模式' }).click()
    await expect(page.locator('html')).toHaveClass(/elderly/)
    await backToHome(page)

    await expect(homeRecommend(page).getByRole('heading', { name: '今日推荐' })).toBeInViewport({ ratio: 0.5 })
    await expect(recommendCards(page).first()).toBeInViewport({ ratio: 0.5 })
    const scrollable = await homeRecommend(page)
      .locator('ul')
      .evaluate((el) => el.scrollWidth > el.clientWidth + 1)
    expect(scrollable).toBe(true)
    await expectNoPageHorizontalOverflow(page)
  })

  test('REQ-008: 深链接直达 #/menu 不自动弹出推荐菜规格弹窗', async ({ page }) => {
    await page.goto('/#/menu')
    await expect(page).toHaveURL(/#\/menu$/)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: '鎏金番茄鸳鸯锅' })).toBeVisible()
  })
})
