import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ShopBrowser } from '@/components/Shop/ShopBrowser'
import { findShopScope, getShopCatalog } from '@/lib/shop/catalog'

// Always fresh, so categories and products added in the admin appear straight away
export const dynamic = 'force-dynamic'

type Args = { params: Promise<{ category: string }> }

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { category: slug } = await params
  const { categories } = await getShopCatalog()
  const found = findShopScope(categories, decodeURIComponent(slug))
  if (!found) return { title: 'Category not found | Printribe' }
  const { category } = found
  return {
    title: `Custom ${category.title} | Printribe`,
    description: category.description || `Custom ${category.title.toLowerCase()}, made to order and delivered on time.`,
    alternates: { canonical: `/shop/${category.slug}` },
  }
}

export default async function CategoryPage({ params }: Args) {
  const { category: slug } = await params
  const { categories, products } = await getShopCatalog()
  const found = findShopScope(categories, decodeURIComponent(slug))
  if (!found) notFound()
  return <ShopBrowser categories={categories} products={products} scope={{ categoryId: found.category.id }} />
}
