import { useState } from 'react'
import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { LIMITS, validateContact } from '../lib/validation.js'
import { submitContact } from '../services/contact.js'
import { usePreferences } from '../hooks/usePreferences.jsx'
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '../lib/contactInfo.js'

export default function Contact({ profile, socials = [], configured = false }) {
  const { t } = usePreferences()
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')

  async function onSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = validateContact({
      name: form.get('name'),
      email: form.get('email'),
      subject: form.get('subject'),
      message: form.get('message'),
    })
    setErrors(result.errors)
    if (!result.ok) {
      setStatus('error')
      setMessage(t('checkFields'))
      return
    }
    if (!configured) {
      setStatus('error')
      setMessage(t('sendViaGithub'))
      return
    }

    setStatus('loading')
    setMessage('')
    const formElement = event.currentTarget
    try {
      await submitContact(result.values)
      formElement.reset()
      setStatus('success')
      setMessage(t('messageSent'))
    } catch (error) {
      setStatus('error')
      setMessage(
        error.message === 'Contact is unavailable until Supabase is configured.'
          ? t('contactUnavailable')
          : error.message === 'The message could not be sent.'
            ? t('sendFailed')
            : error.message,
      )
    }
  }

  return (
    <section id="contact" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal>
        <SectionHeading kicker={t('contactKicker')} title={t('contactTitle')} id="contact-title" />
      </Reveal>
      <div className="grid items-start gap-6 md:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <div className="rounded-[1.8rem] border border-line bg-panel/80 p-6">
            <p className="text-mist">{t('contactIntro')}</p>
            {profile?.location && <p className="mt-6 text-sm text-mist">{profile.location}</p>}
            {profile?.phone && (
              <p className="mt-3">
                <a className="font-semibold text-paper" href={`tel:${profile.phone.replace(/\s+/g, '')}`}>
                  {profile.phone}
                </a>
              </p>
            )}
            <p className="mt-3">
              <a className="font-semibold text-paper" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                WhatsApp {WHATSAPP_DISPLAY}
              </a>
            </p>
            {profile?.email_public && (
              <p className="mt-3">
                <a className="font-semibold text-paper" href={`mailto:${profile.email_public}`}>
                  {profile.email_public}
                </a>
              </p>
            )}
            <ul className="mt-6 flex flex-wrap gap-2">
              {socials.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-full border border-line px-4 py-2 text-sm font-semibold text-paper transition hover:border-brass/50"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
        <form onSubmit={onSubmit} className="space-y-4 rounded-[1.8rem] border border-line bg-panel/80 p-6" noValidate>
          <Field label={t('name')} name="name" error={errors.name ? t(errors.name) : ''} maxLength={LIMITS.name} />
          <Field label={t('email')} name="email" type="email" error={errors.email ? t(errors.email) : ''} maxLength={LIMITS.email} />
          <Field label={t('subject')} name="subject" error={errors.subject ? t(errors.subject) : ''} maxLength={LIMITS.subject} />
          <label className="block text-sm">
            {t('message')}
            <textarea
              name="message"
              rows="6"
              maxLength={LIMITS.message}
              className="mt-2 w-full rounded-xl border border-line bg-ink px-3 py-3 text-paper"
            />
            {errors.message && <span className="mt-1 block text-sm text-brass-soft">{t(errors.message)}</span>}
          </label>
          <button
            type="submit"
            disabled={status === 'loading'}
            className="rounded-full bg-brass px-5 py-3 text-sm font-semibold text-on-accent disabled:opacity-60"
          >
            {status === 'loading' ? t('sending') : t('send')}
          </button>
          {message && (
            <p role={status === 'error' ? 'alert' : 'status'} className="text-sm text-mist">
              {message}
            </p>
          )}
        </form>
        </Reveal>
      </div>
    </section>
  )
}

function Field({ label, name, type = 'text', error, maxLength }) {
  return (
    <label className="block text-sm">
      {label}
      <input
        name={name}
        type={type}
        maxLength={maxLength}
        className="mt-2 w-full rounded-xl border border-line bg-ink px-3 py-3 text-paper"
      />
      {error && <span className="mt-1 block text-sm text-brass-soft">{error}</span>}
    </label>
  )
}
