
import Stripe from 'stripe'
import { buffer } from 'micro'
import { upsertUser, getUser } from '../../../lib/mockdb'
import axios from 'axios'

export const config = { api: { bodyParser: false } }

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed')
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
  const sig = req.headers['stripe-signature']

  let event
  try {
    const buf = await buffer(req)
    event = stripe.webhooks.constructEvent(buf, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  try {
    if (event.type === 'identity.verification_session.verified') {
      const vs = event.data.object
      const account_id = vs?.metadata?.account_id
      if (account_id) upsertUser(account_id, { id_verified: true, id_session_id: vs.id })
      await maybeMarkVerified(account_id)
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      const account_id = session?.metadata?.account_id

      const pi = await stripe.paymentIntents.retrieve(session.payment_intent)
      const customerId = session.customer
      const paymentMethodId = pi.payment_method

      if (account_id) {
        upsertUser(account_id, {
          stripe_customer_id: customerId,
          stripe_payment_method_id: paymentMethodId,
          verification_charge_id: session.payment_intent,
          payment_on_file: true
        })
      }
      await maybeMarkVerified(account_id)
    }
  } catch (err) {
    console.error('Error handling webhook:', err)
    return res.status(500).send('Webhook handler error')
  }

  return res.json({ received: true })
}

async function maybeMarkVerified(account_id) {
  if (!account_id) return
  const u = getUser(account_id)
  if (u?.id_verified && u?.payment_on_file && !u?.verified) {
    try {
      await axios.post(process.env.BASE44_API_URL, {
        account_id,
        verified: true,
        verified_at: new Date().toISOString(),
        stripe_customer_id: u.stripe_customer_id,
        stripe_payment_method_id: u.stripe_payment_method_id
      }, {
        headers: { 'x-internal-secret': process.env.BASE44_INTERNAL_SECRET }
      })
      upsertUser(account_id, { verified: true, verified_at: new Date().toISOString() })
    } catch (err) {
      console.error('Failed to update Base44:', err?.response?.data || err.message)
    }
  }
}
