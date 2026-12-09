import { describe, expect, it } from 'vitest'
import { getProduct, products, recommendedProductIds } from './menu'

describe('首页推荐菜配置', () => {
  it('REQ-001: 固定 4 道且顺序为锅底 → 牛肉 → 虾滑 → 蔬菜', () => {
    expect(recommendedProductIds).toEqual(['p1', 'p3', 'p5', 'p7'])
    expect(recommendedProductIds).toHaveLength(4)
  })

  it('REQ-003: 推荐菜复用 products 中的名称、价格与角标', () => {
    const recommended = recommendedProductIds.map((id) => getProduct(id))

    expect(recommended.map((product) => product?.id)).toEqual(['p1', 'p3', 'p5', 'p7'])
    expect(recommended.map((product) => product?.name)).toEqual([
      'menu.p1.name',
      'menu.p3.name',
      'menu.p5.name',
      'menu.p7.name',
    ])
    expect(recommended.map((product) => product?.price)).toEqual([68, 42, 39, 28])
    expect(recommended.map((product) => product?.badge)).toEqual([
      'menu.badge.popular',
      'menu.badge.chef',
      'menu.badge.new',
      undefined,
    ])
  })

  it('推荐菜均来自单一数据源 products，不复制菜品对象', () => {
    for (const id of recommendedProductIds) {
      const product = getProduct(id)
      expect(product).toBeDefined()
      expect(products).toContain(product)
    }
  })

  it('未知菜品 ID 返回 undefined，供 HomeView 过滤防御', () => {
    expect(getProduct('not-exist')).toBeUndefined()
  })
})
