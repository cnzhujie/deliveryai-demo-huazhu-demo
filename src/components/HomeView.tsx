import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, ChevronRight, MapPin, QrCode, Sparkles, Users } from 'lucide-react'
import hotpot from '@/assets/hotpot.jpg'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { getProduct, recommendedProductIds } from '@/data/menu'
import { money } from '@/lib/utils'
import type { Product } from '@/types'

const tableOptions = [
  { code: 'A08', areaKey: 'bind.area.hall', seats: 4 },
  { code: 'B12', areaKey: 'bind.area.booth', seats: 6 },
  { code: 'C06', areaKey: 'bind.area.room', seats: 4 },
  { code: 'D03', areaKey: 'bind.area.window', seats: 6 },
]

// 固定顺序：锅底 → 牛肉 → 虾滑 → 蔬菜；未知 ID 被过滤，全部无效时不渲染模块
const recommendedProducts = recommendedProductIds
  .map((id) => getProduct(id))
  .filter((product): product is Product => Boolean(product))

interface HomeViewProps {
  soldOut: string[]
  onBind: (table: string, productId?: string) => void
}

export function HomeView({ soldOut, onBind }: HomeViewProps) {
  const { t } = useTranslation()
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null)

  return (
    <main className="relative min-h-screen overflow-hidden bg-rice-100 paper-noise">
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-chili-100 blur-3xl" />
      <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-amber-100 blur-3xl" />
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-2 lg:px-10">
        <section className="flex min-w-0 animate-rise flex-col">
          <div className="order-1">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-chili-500/20 bg-white/80 px-3 py-2 text-xs font-bold text-chili-600 shadow-sm">
              <Sparkles size={14} /> {t('common.concept_badge')}
            </div>
            <p className="mb-3 text-sm font-bold tracking-widest text-chili-500">{t('common.concept_en')}</p>
            <h1 className="max-w-xl text-4xl font-extrabold leading-tight text-charcoal-900 sm:text-5xl lg:text-6xl">
              {t('bind.title_l1')}<br /><span className="text-chili-500">{t('bind.title_l2')}</span>
            </h1>
          </div>

          {recommendedProducts.length > 0 && (
            <section aria-labelledby="home-recommend-title" className="order-2 mt-6 lg:order-4 lg:mt-8">
              <div className="flex items-end justify-between gap-3">
                <h2 id="home-recommend-title" className="text-lg font-extrabold text-charcoal-900 sm:text-xl">{t('home.recommend.title')}</h2>
                <span className="text-xs text-charcoal-500 lg:hidden">{t('home.recommend.hint')}</span>
              </div>
              <p className="mt-1 text-xs text-charcoal-500 sm:text-sm">{t('home.recommend.desc')}</p>
              <ul className="scrollbar-none mt-3 -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
                {recommendedProducts.map((product) => {
                  const unavailable = soldOut.includes(product.id)
                  return (
                    <li key={product.id} className="w-[9.5rem] shrink-0 snap-start lg:w-auto">
                      <button
                        type="button"
                        disabled={unavailable}
                        onClick={() => setPendingProduct(product)}
                        aria-label={t('home.recommend.card_aria', { dish: t(product.name), price: money(product.price) })}
                        title={t(product.name)}
                        className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-charcoal-900/5 bg-white text-left shadow-card transition hover:-translate-y-1 hover:border-chili-500/40 disabled:pointer-events-none disabled:shadow-none"
                      >
                        <div className="relative h-20 w-full overflow-hidden sm:h-24">
                          <img src={product.image} alt={t(product.name)} className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${unavailable ? 'grayscale' : ''}`} />
                          {product.badge && <span className="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-charcoal-900">{t(product.badge)}</span>}
                          {unavailable && <span className="absolute inset-0 flex items-center justify-center bg-white/55 px-2 text-center text-xs font-extrabold text-charcoal-900 backdrop-blur-sm">{t('menu.sold_out')}</span>}
                        </div>
                        <div className="flex flex-1 flex-col p-3">
                          <h3 className="line-clamp-2 text-sm font-extrabold leading-5 text-charcoal-900">{t(product.name)}</h3>
                          <p className="mt-auto pt-2 text-base font-extrabold text-chili-500">{money(product.price)} <small className="text-[10px] font-medium text-charcoal-500">{t('menu.from')}</small></p>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          <p className="order-3 mt-5 max-w-lg text-base leading-7 text-charcoal-500 lg:order-2">{t('bind.desc')}</p>
          <div className="order-4 mt-7 flex flex-wrap gap-3 text-sm text-charcoal-700 lg:order-3">
            {[t('bind.feature1'), t('bind.feature2'), t('bind.feature3')].map((item) => (
              <span key={item} className="flex items-center gap-2 rounded-full bg-white px-3 py-2 shadow-sm"><Check size={15} className="text-chili-500" />{item}</span>
            ))}
          </div>
        </section>

        <section className="animate-rise rounded-3xl border border-white/80 bg-white/90 p-4 shadow-float backdrop-blur sm:p-6">
          <div className="relative mb-6 h-48 overflow-hidden rounded-2xl sm:h-56">
            <img src={hotpot} alt={t('bind.img_alt')} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
              <div><p className="text-xs opacity-80">{t('common.simulated_store')}</p><h2 className="text-xl font-bold">{t('common.store_name')}</h2></div>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs backdrop-blur">{t('common.open')}</span>
            </div>
          </div>
          <div className="mb-4 flex items-center gap-3 rounded-2xl bg-rice-100 p-4">
            <span className="rounded-xl bg-white p-3 text-chili-500 shadow-sm"><QrCode /></span>
            <div className="min-w-0 flex-1"><p className="font-bold text-charcoal-900">{t('bind.qr_title')}</p><p className="text-sm text-charcoal-500">{t('bind.qr_desc')}</p></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {tableOptions.map(({ code, areaKey, seats }, index) => (
              <button key={code} onClick={() => onBind(code)} className="group rounded-2xl border border-charcoal-900/10 bg-white p-4 text-left transition hover:-translate-y-1 hover:border-chili-500 hover:shadow-card">
                <span className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-rice-100 text-sm font-extrabold text-chili-500">{index + 1}</span>
                <p className="font-bold text-charcoal-900">{code} · {t(areaKey)}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-charcoal-500"><Users size={13} /> {t('bind.seats', { count: seats })}</p>
                <ChevronRight size={17} className="ml-auto mt-2 text-charcoal-500 transition group-hover:translate-x-1 group-hover:text-chili-500" />
              </button>
            ))}
          </div>
          <Button onClick={() => onBind('A08')} className="mt-4 w-full"><MapPin size={17} />{t('bind.quick_enter')}</Button>
        </section>
      </div>

      <Dialog open={!!pendingProduct} onOpenChange={(open) => { if (!open) setPendingProduct(null) }}>
        <DialogContent title={t('home.recommend.select_table_title')}>
          {pendingProduct && <>
            <p className="mt-2 text-sm leading-6 text-charcoal-500">{t('home.recommend.select_table_desc', { dish: t(pendingProduct.name) })}</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {tableOptions.map(({ code, areaKey, seats }, index) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    const productId = pendingProduct.id
                    setPendingProduct(null)
                    onBind(code, productId)
                  }}
                  className="group rounded-2xl border border-charcoal-900/10 bg-white p-4 text-left transition hover:border-chili-500 hover:shadow-card"
                >
                  <span className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-rice-100 text-xs font-extrabold text-chili-500">{index + 1}</span>
                  <p className="font-bold text-charcoal-900">{code} · {t(areaKey)}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-charcoal-500"><Users size={13} /> {t('bind.seats', { count: seats })}</p>
                </button>
              ))}
            </div>
            <Button variant="outline" className="mt-4 w-full" onClick={() => setPendingProduct(null)}>{t('home.recommend.cancel')}</Button>
          </>}
        </DialogContent>
      </Dialog>
    </main>
  )
}
