import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@/i18n'
import { HomeView } from './HomeView'

function renderHome(soldOut: string[] = []) {
  const onBind = vi.fn()
  render(<HomeView soldOut={soldOut} onBind={onBind} />)
  return { onBind }
}

function recommendCards() {
  return screen.getAllByRole('button', { name: /^推荐菜 / })
}

function tableButton(code: string) {
  const button = screen.getAllByRole('button').find((item) => item.textContent?.includes(`${code} · `))
  if (!button) throw new Error(`未找到桌台按钮 ${code}`)
  return button
}

describe('HomeView 首页推荐菜模块', () => {
  it('REQ-001/003: 首屏渲染固定 4 道菜及名称/价格/角标', () => {
    renderHome()

    const cards = recommendCards()
    expect(cards).toHaveLength(4)
    expect(cards.map((card) => card.getAttribute('aria-label'))).toEqual([
      '推荐菜 鎏金番茄鸳鸯锅，¥68.00 起',
      '推荐菜 琥珀嫩牛肉，¥42.00 起',
      '推荐菜 鲜虾滑，¥39.00 起',
      '推荐菜 田园蔬菜拼盘，¥28.00 起',
    ])
    expect(within(cards[0]).getByText('人气 No.1')).toBeTruthy()
    expect(within(cards[1]).getByText('主厨推荐')).toBeTruthy()
    expect(within(cards[2]).getByText('新品')).toBeTruthy()
    // p7 无角标：不渲染角标，也不占用占位元素
    expect(within(cards[3]).queryByText(/人气 No.1|主厨推荐|新品/)).toBeNull()
  })

  it('REQ-003: 模块标题与引导语可见', () => {
    renderHome()

    expect(screen.getByRole('heading', { name: '今日推荐' })).toBeTruthy()
    expect(screen.getByText('四道招牌，绑定桌台后即可点选')).toBeTruthy()
  })

  it('REQ-004: 售罄菜品置灰、显示今日售罄且不可点击', () => {
    renderHome(['p3'])

    const soldOutCard = screen.getByRole('button', { name: /琥珀嫩牛肉/ }) as HTMLButtonElement
    expect(soldOutCard.disabled).toBe(true)
    expect(within(soldOutCard).getByText('今日售罄')).toBeTruthy()

    fireEvent.click(soldOutCard)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('REQ-004: 4 道全部售罄仍保留标题与 4 张置灰卡', () => {
    renderHome(['p1', 'p3', 'p5', 'p7'])

    expect(screen.getByRole('heading', { name: '今日推荐' })).toBeTruthy()
    const cards = recommendCards() as HTMLButtonElement[]
    expect(cards).toHaveLength(4)
    expect(cards.every((card) => card.disabled)).toBe(true)
  })

  it('REQ-005: 点击推荐菜先选桌台，选定后携带桌台与菜品回调', async () => {
    const { onBind } = renderHome()

    fireEvent.click(screen.getByRole('button', { name: /琥珀嫩牛肉/ }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: '选择桌台，开始点餐' })).toBeTruthy()
    expect(within(dialog).getByText('已选「琥珀嫩牛肉」，请选择桌台继续。')).toBeTruthy()

    fireEvent.click(within(dialog).getByRole('button', { name: /B12/ }))
    expect(onBind).toHaveBeenCalledTimes(1)
    expect(onBind).toHaveBeenCalledWith('B12', 'p3')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('REQ-005: 取消桌台选择后停留在首页且不绑定桌台', async () => {
    const { onBind } = renderHome()

    fireEvent.click(screen.getByRole('button', { name: /鲜虾滑/ }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: '再看看' }))

    expect(onBind).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(tableButton('A08')).toBeTruthy()
  })

  it('REQ-006: 普通桌台入口不携带预置菜品', () => {
    const { onBind } = renderHome()

    fireEvent.click(tableButton('A08'))
    expect(onBind).toHaveBeenCalledWith('A08')
  })
})
