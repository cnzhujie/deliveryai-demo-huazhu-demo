import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@/i18n'
import { MenuView } from './MenuView'

const diners = ['姚乾', '林夏']

function renderMenu(presetProductId: string | null) {
  const onPresetConsumed = vi.fn()
  const onAdd = vi.fn()
  const view = render(
    <MenuView
      diners={diners}
      soldOut={[]}
      onAdd={onAdd}
      presetProductId={presetProductId}
      onPresetConsumed={onPresetConsumed}
    />,
  )
  return { onPresetConsumed, onAdd, view }
}

describe('MenuView 消费首页预置推荐菜', () => {
  it('REQ-005: 进入点餐页自动打开指定菜品规格弹窗且不自动加购', async () => {
    const { onPresetConsumed, onAdd } = renderMenu('p3')

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: '琥珀嫩牛肉' })).toBeTruthy()
    expect(onPresetConsumed).toHaveBeenCalledTimes(1)
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('REQ-006: 关闭规格弹窗后停留在点餐页，不重复弹出', async () => {
    const { view, onPresetConsumed } = renderMenu('p3')

    let dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: '关闭' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    // 预置值被消费清空后再次进入同一菜品，仍可重新弹窗
    view.rerender(
      <MenuView
        diners={diners}
        soldOut={[]}
        onAdd={vi.fn()}
        presetProductId={null}
        onPresetConsumed={onPresetConsumed}
      />,
    )
    view.rerender(
      <MenuView
        diners={diners}
        soldOut={[]}
        onAdd={vi.fn()}
        presetProductId="p3"
        onPresetConsumed={onPresetConsumed}
      />,
    )
    dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: '琥珀嫩牛肉' })).toBeTruthy()
    expect(onPresetConsumed).toHaveBeenCalledTimes(2)
  })

  it('REQ-006: 无预置菜品时保持默认点餐页，不弹规格窗', async () => {
    const { onPresetConsumed } = renderMenu(null)

    await waitFor(() => expect(onPresetConsumed).not.toHaveBeenCalled())
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('REQ-005: 不存在的预置菜品 ID 不弹窗但会清空预置值', async () => {
    const { onPresetConsumed } = renderMenu('p-not-exist')

    await waitFor(() => expect(onPresetConsumed).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
