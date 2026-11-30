import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ShopBrowser } from '@/components/Shop/ShopBrowser'
import { findShopScope, getShopCatalog } from '@/lib/shop/catalog'

// Always fresh, so categories and products added in the admin appear straight away
export const dynamic = 'force-dynamic'

type Args = { params: Promise<{ category: string; sub: string }> }

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { category: cSlug, sub: sSlug } = await params
  const { categories } = await getShopCatalog()
  const found = findShopScope(categories, decodeURIComponent(cSlug), decodeURIComponent(sSlug))
  if (!found?.sub) return { title: 'Category not found | Printribe' }
  const { category, sub } = found
  return {
    title: `Custom ${sub.title} | Printribe`,
    description: sub.description || `Custom ${sub.title.toLowerCase()}, made to order and delivered on time.`,
    alternates: { canonical: `/shop/${category.slug}/${sub.slug}` },
  }
}

export default async function SubCategoryPage({ params }: Args) {
  const { category: cSlug, sub: sSlug } = await params
  const { categories, products } = await getShopCatalog()
  const found = findShopScope(categories, decodeURIComponent(cSlug), decodeURIComponent(sSlug))
  if (!found?.sub) notFound()
  return <ShopBrowser categories={categories} products={products} scope={{ categoryId: found.category.id, subId: found.sub.id }} />
}
