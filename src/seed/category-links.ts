/**
 * Points the site's category links at each category's own page.
 * Before: "Apparel" -> /shop and "Accessories" -> /shop#cat-accessories (the single All products page).
 * After:  "Apparel" -> /shop/apparel, "T-shirts" -> /shop/apparel/t-shirts, "Accessories" -> /shop/accessories.
 * It changes ONLY links that currently point at /shop or /shop#cat-..., and only when the link's text matches a shop category name.
 * It covers the menu (Header), the Footer and the home page category tiles. Everything else is left exactly as it is.
 * Run with:  npm run fix:category-links        (uses the database in .env: local by default)
 * To run it on the LIVE site, put the live POSTGRES_URL in the environment for that one command.
 */
import 'dotenv/config'
import { getPayload } from 'payload'

import config from '../payload.config'

const OLD = /^\/shop(#cat-.*)?$/

async function run() {
  const payload = await getPayload({ config })
  const cats = await payload.find({ collection: 'product-categories', limit: 500, depth: 0, pagination: false, overrideAccess: true })
  const byId = new Map(cats.docs.map((c) => [c.id, c]))
  const norm = (t: string) => t.trim().toLowerCase()

  // "Apparel" -> /shop/apparel, "T-shirts" -> /shop/apparel/t-shirts
  const target = new Map<string, string>()
  for (const c of cats.docs) {
    if (!c.slug) continue
    const parentId = typeof c.parent === 'object' && c.parent ? c.parent.id : (c.parent as number | null | undefined)
    if (parentId == null) target.set(norm(c.title), `/shop/${c.slug}`)
    else {
      const parent = byId.get(parentId)
      if (parent?.slug && !target.has(norm(c.title))) target.set(norm(c.title), `/shop/${parent.slug}/${c.slug}`)
    }
  }

  let changes = 0
  const walk = (node: any, where: string) => {
    if (Array.isArray(node)) return node.forEach((n) => walk(n, where))
    if (!node || typeof node !== 'object') return
    // A link ({ label, url }) or a home page tile ({ title, url })
    const name = typeof node.label === 'string' ? node.label : typeof node.title === 'string' ? node.title : null
    for (const key of ['url']) {
      if (name && typeof node[key] === 'string' && OLD.test(node[key])) {
        const to = target.get(norm(name))
        if (to) {
          console.log(`  ${where}: "${name}"  ${node[key]}  ->  ${to}`)
          node[key] = to
          changes++
        }
      }
    }
    Object.values(node).forEach((v) => walk(v, where))
  }

  // Menu and footer
  for (const slug of ['header', 'footer'] as const) {
    const g: any = await payload.findGlobal({ slug, depth: 0, overrideAccess: true })
    const before = changes
    walk(g, slug)
    if (changes > before) {
      const { id, createdAt, updatedAt, globalType, ...data } = g
      await payload.updateGlobal({ slug, data, overrideAccess: true, context: { disableRevalidate: true } })
    }
  }

  // Home page category tiles
  const pages = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0, overrideAccess: true })
  const home: any = pages.docs[0]
  if (home) {
    const before = changes
    const tilesBlocks = (home.layout || []).filter((b: any) => b.blockType === 'categoryTiles')
    walk(tilesBlocks, 'home tiles')
    if (changes > before)
      await payload.update({ collection: 'pages', id: home.id, data: { layout: home.layout }, overrideAccess: true, context: { disableRevalidate: true } })
  }

  console.log(changes ? `Updated ${changes} link(s).` : 'No links needed changing.')
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
