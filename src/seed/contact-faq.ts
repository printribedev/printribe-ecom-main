/**
 * Copies the built-in Contact page questions into the admin (Contact details > Frequently asked questions) so they can be edited there.
 * It only fills the list when it is EMPTY. If questions are already saved there, nothing is changed.
 * Run with:  npm run seed:faq        (uses the database in .env: local by default)
 * To run it on the LIVE site, put the live POSTGRES_URL in the environment for that one command.
 */
import 'dotenv/config'
import { getPayload } from 'payload'

import config from '../payload.config'
import { FAQ } from '../lib/contact/faq'

async function run() {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'contact-settings', depth: 0, overrideAccess: true })
  if (settings.faq?.length) {
    console.log(`Contact FAQ: already has ${settings.faq.length} question(s), left as it is.`)
  } else {
    await payload.updateGlobal({
      slug: 'contact-settings',
      overrideAccess: true,
      data: { faq: FAQ.map((f) => ({ question: f.q, answer: f.a })) },
    })
    console.log(`Contact FAQ: copied ${FAQ.length} questions.`)
  }
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
