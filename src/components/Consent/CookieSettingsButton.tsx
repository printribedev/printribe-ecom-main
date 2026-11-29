'use client'

import React from 'react'

import { OPEN_COOKIE_SETTINGS } from '@/lib/consent'

/** Footer link that reopens the cookie banner so a visitor can change their choice. */
export function CookieSettingsButton() {
  return (
    <button type="button" className="hover:text-white" onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))}>
      Cookie settings
    </button>
  )
}
