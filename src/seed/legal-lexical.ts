/** Turns the built-in legal text into the rich-text format the admin editor stores. Shared by the legal seed scripts. */
import type { LegalBlock } from '../components/Legal/LegalPage'

const EMAIL = 'info@theprintribe.com'

const text = (t: string) => ({ type: 'text', version: 1, text: t, format: 0, mode: 'normal', style: '', detail: 0 })

// Splits a sentence so the email address becomes a mailto link.
const inline = (t: string) => {
  const parts = t.split(EMAIL)
  const out: any[] = []
  parts.forEach((part, i) => {
    if (part) out.push(text(part))
    if (i < parts.length - 1)
      out.push({
        type: 'link',
        version: 3,
        direction: 'ltr',
        format: '',
        indent: 0,
        fields: { linkType: 'custom', url: `mailto:${EMAIL}`, newTab: false },
        children: [text(EMAIL)],
      })
  })
  return out
}

const node = (type: string, children: any[], extra: Record<string, unknown> = {}) => ({
  type,
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  children,
  ...extra,
})

const block = (b: LegalBlock) => {
  if (b.type === 'h3') return node('heading', [text(b.text)], { tag: 'h3' })
  if (b.type === 'ul')
    return node(
      'list',
      b.items.map((it, i) => node('listitem', inline(it), { value: i + 1 })),
      { listType: 'bullet', start: 1, tag: 'ul' },
    )
  return node('paragraph', inline(b.text), { textFormat: 0, textStyle: '' })
}

export const lexical = (blocks: LegalBlock[]) => ({
  root: { type: 'root', version: 1, direction: 'ltr', format: '', indent: 0, children: blocks.map(block) },
})
