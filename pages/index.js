
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Home() {
  const [accountId, setAccountId] = useState('')
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const url = new URL(window.location.href)
    const aid = url.searchParams.get('account_id')
    if (aid) setAccountId(aid)
  }, [])

  async function startIdentity() {
    setError('')
    if (!accountId) return setError('Missing account_id in URL')
    if (!agree) return setError('Please agree to the P2P Terms of Service')
    if (!name || !address || !phone) return setError('Please complete all fields')

    try {
      setLoading(true)
      const res = await axios.post('/api/identity/start', {
        account_id: accountId,
        name, address, phone, agree
      })
      window.location.href = res.data.url
    } catch (e) {
      console.error(e)
      setError(e?.response?.data?.error || 'Failed to start identity session')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Verify your account</h1>
        <p className="notice">
          This will verify your government ID and save a payment method securely with Stripe.
          After ID is approved, you'll pay a non-refundable $5 CAD verification fee
          and your card will be saved for off-session billing if auction invoices go unpaid for 48 hours.
        </p>

        <div className="row">
          <div>
            <label>Immutable Account ID (from your app)</label>
            <input type="text" value={accountId} onChange={e => setAccountId(e.target.value)} placeholder="e.g. usr_abc123" />
          </div>
        </div>
        <div className="row">
          <div>
            <label>Full Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="As on your ID" />
          </div>
        </div>
        <div className="row">
          <div>
            <label>Address</label>
            <input type="text" value={address} onChange={e => setAddress(e.target.value)} placeholder="Street, City, Province, Postal" />
          </div>
        </div>
        <div className="row">
          <div>
            <label>Phone</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 555 123 4567" />
          </div>
        </div>

        <label style={{marginTop: 12}}>
          <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} /> I agree to the P2P Terms of Service and consent to off-session billing for unpaid invoices after 48 hours.
        </label>

        {error && <p className="notice" style={{borderLeftColor:'#ef4444'}}>Error: {error}</p>}

        <div style={{marginTop: 16}}>
          <button disabled={loading} onClick={startIdentity}>
            {loading ? 'Starting…' : 'Start ID Verification'}
          </button>
        </div>

        <p className="footer">Need help? Contact support.</p>
      </div>
    </div>
  )
}
