'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { OptImg } from '@/components/OptImg'
import {
  INDIAN_STATES,
  validateAddressLine1,
  validateAddressLine2,
  validateCity,
  validateEmail,
  validateName,
  validatePhone,
  validatePincode,
  type DetailsInput,
} from '@/lib/shop/validation'

const rupees = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

export type CheckoutSummary = {
  slug: string
  title: string
  image: string | null
  colour: string
  sizes: { size: string; quantity: number }[]
  quantity: number
  unitPrice: number
  subtotal: number
  deliveryFee: number
  total: number
  /** Set when the order comes from a design made in the design studio. */
  design?: { token: string; slug: string; printing: number; previews: string[]; productSizes: string[] }
}

type Field = keyof DetailsInput
const RULES: Record<Field, (v: string) => string | null> = {
  name: validateName,
  phone: validatePhone,
  email: validateEmail,
  line1: validateAddressLine1,
  line2: validateAddressLine2,
  city: validateCity,
  state: (v) => (v ? null : 'Choose your state.'),
  pincode: validatePincode,
}

const inputCls = (bad: boolean) =>
  `mt-1 w-full rounded-lg border px-3.5 py-3 text-[16px] text-ink outline-none focus:border-ink ${
    bad ? 'border-error' : 'border-border'
  }`

export const CheckoutForm: React.FC<{ s: CheckoutSummary; prefill?: Partial<DetailsInput>; signInHref?: string }> = ({ s, prefill, signInHref }) => {
  const router = useRouter()
  const [v, setV] = useState<DetailsInput>({ name: '', phone: '', email: '', line1: '', line2: '', city: '', state: '', pincode: '', ...prefill })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [bySize, setBySize] = useState<Record<string, number>>({})
  const [sizeError, setSizeError] = useState('')
  const needSizes = !!s.design && s.design.productSizes.length > 0
  const sizeSum = Object.values(bySize).reduce((a, b) => a + b, 0)

  const set = (f: Field, val: string) => setV((cur) => ({ ...cur, [f]: val }))
  const blur = (f: Field) => {
    const msg = RULES[f](v[f] ?? '')
    setErrors((cur) => {
      const next = { ...cur }
      if (msg) next[f] = msg
      else delete next[f]
      return next
    })
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    const found: Partial<Record<Field, string>> = {}
    ;(Object.keys(RULES) as Field[]).forEach((f) => {
      const m = RULES[f](v[f] ?? '')
      if (m) found[f] = m
    })
    setErrors(found)
    if (needSizes && sizeSum !== s.quantity) {
      setSizeError(`Choose sizes for all ${s.quantity} pieces. You have chosen ${sizeSum}.`)
      document.getElementById('size-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setSizeError('')
    if (Object.keys(found).length) {
      document.querySelector<HTMLElement>('[data-invalid="true"]')?.focus()
      return
    }
    setBusy(true)
    try {
      const sizes = Object.fromEntries(s.sizes.map((x) => [x.size, x.quantity]))
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          s.design
            ? { design: s.design.token, sizes: bySize, details: v }
            : { slug: s.slug, colour: s.colour, sizes, qty: s.quantity, details: v },
        ),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.errors) setErrors(data.errors)
        else setFormError(data.error || 'Something went wrong. Please try again.')
        setBusy(false)
        return
      }
      router.push(`/checkout/payment?o=${encodeURIComponent(data.number)}&t=${encodeURIComponent(data.token)}`)
    } catch {
      setFormError('Could not reach the server. Please check your internet and try again.')
      setBusy(false)
    }
  }

  const text = (f: Field, label: string, opts: { type?: string; auto?: string; hint?: string; optional?: boolean; inputMode?: 'numeric' | 'tel' } = {}) => (
    <label className="block">
      <span className="text-[15px] text-body">
        {label}
        {opts.optional && <span className="text-muted-foreground"> (optional)</span>}
      </span>
      <input
        type={opts.type || 'text'}
        value={v[f] ?? ''}
        autoComplete={opts.auto}
        inputMode={opts.inputMode}
        data-invalid={errors[f] ? 'true' : undefined}
        aria-invalid={!!errors[f]}
        onChange={(e) => set(f, e.target.value)}
        onBlur={() => blur(f)}
        className={inputCls(!!errors[f])}
      />
      {errors[f] ? (
        <span className="mt-1 block text-sm text-error">{errors[f]}</span>
      ) : (
        opts.hint && <span className="mt-1 block text-sm text-muted-foreground">{opts.hint}</span>
      )}
    </label>
  )

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
      <form onSubmit={submit} noValidate className="space-y-5">
        {needSizes && s.design && (
          <section id="size-picker" className="space-y-3">
            <h2 className="font-heading text-2xl">Choose sizes</h2>
            <p className="text-[15px] text-body">
              Your design is for {s.quantity} {s.quantity === 1 ? 'piece' : 'pieces'}. Split them across sizes.{' '}
              <Link href={`/design/${s.design.slug}?d=${encodeURIComponent(s.design.token)}`} className="text-sky underline underline-offset-2">
                Change quantity or design
              </Link>
            </p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {s.design.productSizes.map((sz) => (
                <label key={sz} className="block text-center">
                  <span className="text-sm text-body">{sz}</span>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={bySize[sz] ?? ''}
                    placeholder="0"
                    onChange={(e) => {
                      const n = Math.max(0, Math.floor(Number(e.target.value)) || 0)
                      setBySize((cur) => ({ ...cur, [sz]: n }))
                      setSizeError('')
                    }}
                    className="mt-1 w-full rounded-lg border border-border px-2 py-2.5 text-center text-[16px] outline-none focus:border-ink"
                  />
                </label>
              ))}
            </div>
            <p className={`text-[15px] ${sizeError ? 'text-error' : sizeSum === s.quantity ? 'text-body' : 'text-muted-foreground'}`} role={sizeError ? 'alert' : undefined}>
              {sizeError || `${sizeSum} of ${s.quantity} pieces chosen`}
            </p>
          </section>
        )}

        <h2 className="font-heading pt-2 text-2xl">Your details</h2>
        {signInHref && (
          <p className="text-[15px] text-body">
            Have an account?{' '}
            <Link href={signInHref} className="text-sky underline underline-offset-2">
              Sign in
            </Link>{' '}
            to find this order in your account later.
          </p>
        )}
        {text('name', 'Full name', { auto: 'name' })}
        <div className="grid gap-5 sm:grid-cols-2">
          {text('phone', 'Mobile number', { type: 'tel', auto: 'tel', inputMode: 'tel', hint: 'We call or WhatsApp only about your order.' })}
          {text('email', 'Email', { type: 'email', auto: 'email', hint: 'Your order updates come here.' })}
        </div>

        <h2 className="font-heading pt-4 text-2xl">Delivery address</h2>
        {text('line1', 'Address', { auto: 'address-line1', hint: 'House or flat number, building, street' })}
        {text('line2', 'Landmark or area', { auto: 'address-line2', optional: true })}
        <div className="grid gap-5 sm:grid-cols-2">
          {text('city', 'City', { auto: 'address-level2' })}
          <label className="block">
            <span className="text-[15px] text-body">State</span>
            <select
              value={v.state}
              data-invalid={errors.state ? 'true' : undefined}
              onChange={(e) => set('state', e.target.value)}
              onBlur={() => blur('state')}
              autoComplete="address-level1"
              className={inputCls(!!errors.state)}
            >
              <option value="">Choose state</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {errors.state && <span className="mt-1 block text-sm text-error">{errors.state}</span>}
          </label>
        </div>
        <div className="sm:max-w-[240px]">{text('pincode', 'Pincode', { auto: 'postal-code', inputMode: 'numeric' })}</div>

        {formError && (
          <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-[15px] text-error">
            {formError}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-sky py-3.5 text-[17px] font-medium text-white hover:bg-sky/90 disabled:opacity-60"
        >
          {busy ? 'Checking your details…' : 'Continue to payment'}
        </button>
        <p className="text-center text-sm text-muted-foreground">You will pay securely on the next step (UPI, cards, netbanking).</p>
      </form>

      {/* Order summary */}
      <aside className="h-fit rounded-xl border border-border p-6 lg:sticky lg:top-28">
        <h2 className="font-heading text-xl">Your order</h2>
        <div className="mt-4 flex gap-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F3F4F6]">
            {s.image && <OptImg src={s.image} width={256} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="min-w-0 text-[15px]">
            <div className="font-heading text-[17px] text-ink">{s.title}</div>
            {s.colour && <div className="text-body">Colour: {s.colour}</div>}
            {s.design
              ? sizeSum > 0 && <div className="text-body">{Object.entries(bySize).filter(([, n]) => n > 0).map(([k, n]) => `${k} × ${n}`).join(', ')}</div>
              : s.sizes.length > 0 && <div className="text-body">{s.sizes.map((x) => `${x.size} × ${x.quantity}`).join(', ')}</div>}
            {s.design && s.design.printing > 0 && <div className="text-body">Printing included: {rupees(s.design.printing)} per piece</div>}
          </div>
        </div>
        <dl className="mt-5 space-y-2 border-t border-border pt-4 text-[15px]">
          <div className="flex justify-between text-body">
            <dt>
              {s.quantity} pieces × {rupees(s.unitPrice)}
            </dt>
            <dd>{rupees(s.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-body">
            <dt>Delivery</dt>
            <dd>{s.deliveryFee === 0 ? 'Free' : rupees(s.deliveryFee)}</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-3 font-heading text-lg text-ink">
            <dt>Total (GST included)</dt>
            <dd>{rupees(s.total)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  )
}
