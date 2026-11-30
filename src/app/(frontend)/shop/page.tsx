import type { Metadata } from 'next'
import React from 'react'

import { ShopBrowser } from '@/components/Shop/ShopBrowser'
import { getShopCatalog } from '@/lib/shop/catalog'

// Always fresh, so products added in the admin appear straight away
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'All products | Printribe',
  description: 'Custom apparel and accessories, made to order and delivered on time.',
  alternates: { canonical: '/shop' },
}

export default async function ShopPage() {
  const { categories, products } = await getShopCatalog()
  return <ShopBrowser categories={categories} products={products} />
}
