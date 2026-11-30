import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { ShopCategory, ShopProduct } from '@/components/Shop/types'
import type { Media } from '@/payload-types'

const url = (m: unknown): string | null => {
  if (!m || typeof m !== 'object') return null
  const media = m as Media
  return media.url || null
}

/** "10 to 15 days" -> 15, "7 days" -> 7. Used by the Delivery filter. */
const daysFrom = (text: string | null | undefined): number => {
  const nums = (text || '').match(/\d+/g)?.map(Number) ?? []
  return nums.length ? Math.max(...nums) : 99
}

const idOf = (v: unknown): number | null =>
  typeof v === 'number' ? v : v && typeof v === 'object' ? (v as { id: number }).id : null

/** Every shop category and every published product, as plain data for the shop pages. */
export async function getShopCatalog(): Promise<{ categories: ShopCategory[]; products: ShopProduct[] }> {
  const payload = await getPayload({ config: configPromise })

  const [cats, prods] = await Promise.all([
    payload.find({ collection: 'product-categories', limit: 200, depth: 1, pagination: false }),
    payload.find({
      collection: 'products',
      limit: 500,
      depth: 1,
      pagination: false,
      where: { published: { equals: true } },
      sort: 'createdAt',
    }),
  ])

  const categories: ShopCategory[] = cats.docs.map((c) => ({
    id: c.id,
    title: c.title,
    slug: c.slug || String(c.id),
    description: c.description || '',
    image: url(c.image),
    parentId: idOf(c.parent),
    order: c.order ?? 10,
  }))

  const products: ShopProduct[] = prods.docs.flatMap((p) => {
    const categoryId = idOf(p.category)
    if (categoryId == null) return []
    return [
      {
        id: p.id,
        title: p.title,
        slug: p.slug || String(p.id),
        price: p.price,
        minQty: p.minQuantity ?? 1,
        deliveryDays: p.deliveryDays || '',
        maxDays: daysFrom(p.deliveryDays),
        image: url(p.images?.[0]?.image),
        hoverImage: url(p.images?.[1]?.image),
        colours: (p.colours || []).map((c) => ({ name: c.name, hex: c.hex })),
        categoryId,
        subCategoryId: idOf(p.subCategory),
      },
    ]
  })

  return { categories, products }
}

/** Finds the main category (and optionally the sub-category) for a shop address such as /shop/apparel/t-shirts. */
export const findShopScope = (categories: ShopCategory[], categorySlug: string, subSlug?: string) => {
  const category = categories.find((c) => c.parentId == null && c.slug === categorySlug)
  if (!category) return null
  if (!subSlug) return { category, sub: null }
  const sub = categories.find((c) => c.parentId === category.id && c.slug === subSlug)
  return sub ? { category, sub } : null
}
