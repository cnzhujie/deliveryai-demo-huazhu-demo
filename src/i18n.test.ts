import { describe, expect, it } from 'vitest'
import i18next from 'i18next'
import '@/i18n'

type RecommendResources = Record<string, string>

function recommendKeys(language: 'zh' | 'en'): string[] {
  const bundle = i18next.getResourceBundle(language, 'translation') as {
    home: { recommend: RecommendResources }
  }
  return Object.keys(bundle.home.recommend).sort()
}

describe('首页推荐菜 i18n', () => {
  it('REQ-007: zh/en 的 home.recommend 键集合一致', () => {
    expect(recommendKeys('zh')).toEqual(recommendKeys('en'))
    expect(recommendKeys('zh')).toEqual([
      'cancel',
      'card_aria',
      'desc',
      'hint',
      'select_table_desc',
      'select_table_title',
      'title',
    ])
  })

  it('REQ-003/007: 卡片可访问名与桌台弹窗文案随语言插值', () => {
    expect(i18next.t('home.recommend.card_aria', { lng: 'zh', dish: '琥珀嫩牛肉', price: '¥42.00' })).toBe(
      '推荐菜 琥珀嫩牛肉，¥42.00 起',
    )
    expect(i18next.t('home.recommend.card_aria', { lng: 'en', dish: 'Amber Tender Beef', price: '¥42.00' })).toBe(
      'Recommended dish Amber Tender Beef, from ¥42.00',
    )
    expect(i18next.t('home.recommend.select_table_desc', { lng: 'zh', dish: '琥珀嫩牛肉' })).toBe(
      '已选「琥珀嫩牛肉」，请选择桌台继续。',
    )
    expect(i18next.t('home.recommend.select_table_desc', { lng: 'en', dish: 'Amber Tender Beef' })).toBe(
      'Selected "Amber Tender Beef". Choose a table to continue.',
    )
  })
})
