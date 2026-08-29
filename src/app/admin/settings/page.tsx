'use client'

import { useEffect, useState } from 'react'

/**
 * Admin screen for the mailbox that receives customer enquiries. This exists so
 * the address can be changed by the business owner while the site is running,
 * instead of requiring a code change and a redeploy.
 */
export default function NotificationSettingsPage() {
  const [email, setEmail] = useState('')
  const [effective, setEffective] = useState<string | null>(null)
  const [usingFallback, setUsingFallback] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          throw new Error('You need to sign in as an administrator to change this.')
        }
        if (!res.ok) throw new Error('Could not load the current setting.')
        return res.json()
      })
      .then((data) => {
        setEmail(data.salesNotificationEmail || '')
        setEffective(data.effectiveRecipient)
        setUsingFallback(!!data.usingFallback)
      })
      .catch((err) => setMessage({ type: 'error', text: err.message }))
      .finally(() => setLoading(false))
  }, [])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ salesNotificationEmail: email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not save.')
      setEffective(data.salesNotificationEmail)
      setUsingFallback(false)
      setMessage({ type: 'ok', text: 'Saved. New enquiries will go to this address.' })
    } catch (err) {
      setMessage({ type: 'error', text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Enquiry notifications</h1>
      <p className="mt-2 text-gray-600">
        New customer enquiries are emailed to this address. You can change it at any time;
        the change takes effect within a few seconds without redeploying the site.
      </p>

      {loading ? (
        <p className="mt-8 text-gray-500">Loading…</p>
      ) : (
        <form onSubmit={save} className="mt-8 space-y-4">
          <label className="block">
            <span className="block text-sm font-medium text-gray-700">
              Notification email
            </span>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sales@yourcompany.com"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <span className="mt-1 block text-xs text-gray-500">
              Separate several addresses with commas to notify a whole team.
            </span>
          </label>

          {effective && (
            <p className="text-sm text-gray-600">
              Currently delivering to <strong>{effective}</strong>
              {usingFallback && ' (inherited from server configuration)'}
            </p>
          )}
          {!effective && (
            <p className="text-sm text-red-700">
              No address is configured, so nobody is being notified of new enquiries.
              Enquiries are still saved and visible in the admin area.
            </p>
          )}

          {message && (
            <p
              className={
                message.type === 'ok'
                  ? 'text-sm text-green-700'
                  : 'text-sm text-red-700'
              }
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-amber-600 px-4 py-2 text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </form>
      )}
    </div>
  )
}
