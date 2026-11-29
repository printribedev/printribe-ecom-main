/**
 * Puts the updated Privacy Policy text (cookies, analytics and consent) into the admin page /privacy.
 * Safe to run: it only replaces the text if the page still has one of the earlier built-in versions (checked by its section headings).
 * If someone has already edited the page in the admin, it is left exactly as it is.
 * Run with:  npm run update:privacy        (uses the database in .env: local by default)
 * To run it on the LIVE site, put the live POSTGRES_URL in the environment for that one command.
 */
import 'dotenv/config'
import { getPayload } from 'payload'

import config from '../payload.config'
import { privacy } from '../lib/legal/privacy'
import { lexical } from './legal-lexical'

// Section headings of the earlier built-in versions. A page whose headings differ has been edited by hand and is never touched.
const OLD_VERSIONS = [
  ['1. Information We Collect','2. How We Use Your Information','3. How We Share Your Information','4. Data Security','5. Cookies and Tracking Technologies','6. Your Rights','7. Third-Party Links','8. Changes to This Privacy Policy'],
  ['1. Information We Collect','2. How We Use Your Information','3. How We Share Your Information','4. Data Security','5. Cookies, Analytics and Your Consent','6. Your Rights','7. Third-Party Links','8. Changes to This Privacy Policy'],
].map((h) => h.join('|'))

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
  const current = ((layout[idx].sections || []) as any[]).map((x) => x.heading).join('|')
  // Same headings as now: only replace if the page still has the earlier wording that named specific providers.
  const namesProviders = /Google|Microsoft|Razorpay/.test(JSON.stringify(layout[idx].sections || []))
  if (current === privacy.sections.map((x) => x.heading).join('|') && !namesProviders) {
    console.log('Privacy page already has the latest sections. Left as it is.')
    process.exit(0)
  }
  if (!OLD_VERSIONS.includes(current) && !(current === privacy.sections.map((x) => x.heading).join('|') && namesProviders)) {
    console.log('Privacy page has been edited in the admin. Left as it is.')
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
