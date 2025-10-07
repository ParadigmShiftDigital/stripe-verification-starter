
import Stripe from 'stripe'
import { upsertUser } from '../../../lib/mockdb'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { account_id, name, address, phone } = req.body || {}
  if (!account_id) return res.status(400).json({ error: 'Missing account_id' })

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
  try {
    upsertUser(account_id, { name, address, phone, tos_accepted: true })

    const success = `${process.env.PUBLIC_BASE_URL || 'http://localhost:3000'}/done-id?account_id=${encodeURIComponent(account_id)}`
    const cancel = `${process.env.PUBLIC_BASE_URL || 'http://localhost:3000'}/?canceled=1`

    const session = await stripe.identity.verificationSessions.create({
      type: 'document',
      metadata: { account_id },
      options: { document: { require_id_number: true } },
      success_url: success,
      cancel_url: cancel
    })
    return res.status(200).json({ url: session.url })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message || 'Failed to start identity session' })
  }
}
