'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { CommissionModeId, CommissionSizeId } from '@/lib/commissions'

export type CommissionSizeChoice = CommissionSizeId | 'unsure'

export interface NeighborhoodInquiryFormProps {
  inquiryEmail?: string
  ctaLabel: string
  /** Sanitized ?source= value (or "direct"). Hidden from UI; included in email. */
  source: string
  /** Studio period line as shown on the page (or a none-scheduled sentence). */
  studioPeriodLabel: string
  labels: {
    name: string
    email: string
    place: string
    mode: string
    modeYours: string
    modeFound: string
    modeTaken: string
    size: string
    sizeLarge: string
    sizeWide: string
    sizeSmall: string
    sizeUnsure: string
    note: string
    submit: string
    mailtoHint: string
    noEmailHint: string
    clipboardCopied: string
  }
}

type FormState = {
  name: string
  email: string
  place: string
  mode: CommissionModeId | ''
  size: CommissionSizeChoice | ''
  note: string
}

const INITIAL: FormState = {
  name: '',
  email: '',
  place: '',
  mode: '',
  size: '',
  note: '',
}

function modeLabel(
  mode: FormState['mode'],
  labels: NeighborhoodInquiryFormProps['labels']
): string {
  if (mode === 'yours') return labels.modeYours
  if (mode === 'found') return labels.modeFound
  if (mode === 'taken') return labels.modeTaken
  return mode
}

function sizeLabel(
  size: FormState['size'],
  labels: NeighborhoodInquiryFormProps['labels']
): string {
  if (size === 'large') return labels.sizeLarge
  if (size === 'wide') return labels.sizeWide
  if (size === 'small') return labels.sizeSmall
  if (size === 'unsure') return labels.sizeUnsure
  return size
}

function buildBriefBody(
  form: FormState,
  labels: NeighborhoodInquiryFormProps['labels'],
  source: string,
  studioPeriodLabel: string
) {
  return [
    'Commission inquiry',
    '',
    `Name: ${form.name}`,
    `Email: ${form.email}`,
    `How to begin: ${modeLabel(form.mode, labels)}`,
    `Place: ${form.place}`,
    `Size: ${sizeLabel(form.size, labels)}`,
    `Studio period: ${studioPeriodLabel}`,
    `Source: ${source}`,
    '',
    'Note:',
    form.note || '(none)',
  ].join('\n')
}

export default function NeighborhoodInquiryForm({
  inquiryEmail,
  ctaLabel,
  source,
  studioPeriodLabel,
  labels,
}: NeighborhoodInquiryFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL)
  const [sentViaMailto, setSentViaMailto] = useState(false)

  const update =
    (key: keyof FormState) =>
    (
      event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      setForm((prev) => ({ ...prev, [key]: event.target.value }))
    }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const body = buildBriefBody(form, labels, source, studioPeriodLabel)
    const subject = encodeURIComponent(
      `Commission — ${form.place || form.name || 'inquiry'}`
    )
    const encodedBody = encodeURIComponent(body)

    if (inquiryEmail) {
      window.location.href = `mailto:${inquiryEmail}?subject=${subject}&body=${encodedBody}`
      setSentViaMailto(true)
      return
    }

    void navigator.clipboard?.writeText(body)
    setSentViaMailto(true)
  }

  return (
    <form className="neighborhood-inquiry" onSubmit={onSubmit} noValidate={false}>
      <div className="neighborhood-inquiry-grid">
        <label className="neighborhood-field">
          <span>{labels.name}</span>
          <input
            required
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={update('name')}
          />
        </label>
        <label className="neighborhood-field">
          <span>{labels.email}</span>
          <input
            required
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
          />
        </label>
        <label className="neighborhood-field neighborhood-field--full">
          <span>{labels.mode}</span>
          <select
            required
            name="mode"
            value={form.mode}
            onChange={update('mode')}
          >
            <option value="" disabled>
              —
            </option>
            <option value="yours">{labels.modeYours}</option>
            <option value="found">{labels.modeFound}</option>
            <option value="taken">{labels.modeTaken}</option>
          </select>
        </label>
        <label className="neighborhood-field neighborhood-field--full">
          <span>{labels.place}</span>
          <input
            required
            name="place"
            value={form.place}
            onChange={update('place')}
          />
        </label>
        <label className="neighborhood-field neighborhood-field--full">
          <span>{labels.size}</span>
          <select
            required
            name="size"
            value={form.size}
            onChange={update('size')}
          >
            <option value="" disabled>
              —
            </option>
            <option value="small">{labels.sizeSmall}</option>
            <option value="wide">{labels.sizeWide}</option>
            <option value="large">{labels.sizeLarge}</option>
            <option value="unsure">{labels.sizeUnsure}</option>
          </select>
        </label>
        <label className="neighborhood-field neighborhood-field--full">
          <span>{labels.note}</span>
          <textarea
            name="note"
            rows={4}
            value={form.note}
            onChange={update('note')}
          />
        </label>
      </div>

      <button type="submit" className="neighborhood-submit">
        {ctaLabel || labels.submit}
      </button>

      <p className="mt-3 text-artwork-meta text-text-muted">
        {inquiryEmail ? labels.mailtoHint : labels.noEmailHint}
      </p>
      {sentViaMailto && !inquiryEmail && (
        <p className="mt-2 text-artwork-meta text-text-dark">
          {labels.clipboardCopied}
        </p>
      )}
    </form>
  )
}
