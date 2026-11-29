/**
 * Puts the updated Privacy Policy text (cookies, analytics and consent) into the admin page /privacy.
 * Safe to run: it only replaces the text if the page still has the OLD wording (last updated 19 November 2026).
 * If someone has already edited the page in the admin, it is left exactly as it is.
 * Run with:  npm run update:privacy        (uses the database in .env: local by default)
 * To run it on the LIVE site, put the live POSTGRES_URL in the environment for that one command.
 */
import 'dotenv/config'
import { getPayload } from 'payload'

import config from '../payload.config'
import { privacy } from '../lib/legal/privacy'
import { lexical } from './legal-lexical'

const OLD_DATE = '19 November 2026'

async function run() {
  const payload = await getPayload({ config })
  const res = await payload.find({ collection: 'pages', where: { slug: { equals: 'privacy' } }, limit: 1, depth: 0, overrideAccess: true })
  const page = res.docs[0]
  if (!page) {
    console.log('Privacy page is not in the admin yet (run seed:legal first). Nothing changed.')
    process.exit(0)
  }
  const layout = (page.layout || []) as any[]
  const idx = layout.findIndex((b) => b.blockType === 'textPage')
  if (idx === -1) {
    console.log('Privacy page has no Text page block. Nothing changed.')
    process.exit(0)
  }
  if (layout[idx].updated !== OLD_DATE) {
    console.log(`Privacy page was already changed (last updated "${layout[idx].updated}"). Left as it is.`)
    process.exit(0)
  }
  layout[idx] = {
    ...layout[idx],
    updated: privacy.updated,
    title: privacy.title,
    intro: privacy.intro,
    sections: privacy.sections.map((s) => ({ heading: s.heading, body: lexical(s.blocks) })),
  }
  await payload.update({ collection: 'pages', id: page.id, data: { layout } as any, overrideAccess: true, context: { disableRevalidate: true } })
  console.log(`Privacy page updated (${privacy.sections.length} sections, last updated ${privacy.updated}).`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
