
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const secret = req.headers['x-internal-secret']
  if (secret !== process.env.BASE44_INTERNAL_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  return res.status(200).json({ ok: true })
}
