
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function DoneID() {
  const [status, setStatus] = useState('Preparing checkout…')

  useEffect(() => {
    const url = new URL(window.location.href)
    const account_id = url.searchParams.get('account_id')
    if (!account_id) {
      setStatus('Missing account_id. Please return to verification.')
      return
    }
    axios.post('/api/checkout/start', { account_id })
      .then(res => { window.location.href = res.data.url })
      .catch(err => {
        console.error(err)
        setStatus(err?.response?.data?.error || 'Failed to create checkout session.')
      })
  }, [])

  return (
    <div className="container">
      <div className="card">
        <h1>Identity Verified</h1>
        <p>{status}</p>
      </div>
    </div>
  )
}
