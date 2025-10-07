
import Stripe from 'stripe'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { account_id } = req.body || {}
  if (!account_id) return res.status(400).json({ error: 'Missing account_id' })

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
  try {
    const success = `${process.env.PUBLIC_BASE_URL || 'http://localhost:3000'}/done-checkout?account_id=${encodeURIComponent(account_id)}`
    const cancel = `${process.env.PUBLIC_BASE_URL || 'http://localhost:3000'}/done-id?account_id=${encodeURIComponent(account_id)}&checkoutCanceled=1`

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_creation: 'always',
      line_items: [{
        price_data: {
          currency: 'cad',
          unit_amount: 500,
          product_data: { name: 'Account Verification (non-refundable)' }
        },
        quantity: 1
      }],
      payment_intent_data: {
        setup_future_usage: 'off_session',
        metadata: { account_id, reason: 'verification_fee' }
      },
      metadata: { account_id },
      success_url: success,
      cancel_url: cancel
    })

    return res.status(200).json({ url: session.url })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message || 'Failed to create checkout session' })
  }
}
