// Canyon Compute Desk — inquiry endpoint (Vercel serverless function)
// Receives the Compute page box submission and emails it to the desk via Resend.
// Requires env var RESEND_API_KEY on the Vercel project. Domain canyongm.com must be verified in Resend.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { side, note, email, botcheck } = req.body || {};
  if (botcheck) return res.status(200).json({ ok: true });
  const s = side === 'Sell' ? 'Sell' : 'Buy';
  const em = String(email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return res.status(400).json({ error: 'Valid email required' });
  const n = String(note || '').trim().slice(0, 1000);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Canyon Compute Desk <desk@canyongm.com>',
        to: ['info@canyongm.com', 'francesco@canyongm.com'],
        reply_to: em,
        subject: 'Compute Desk Inquiry \u2014 ' + s + ' GPU Capacity',
        text: 'Side: ' + s + '\nEmail: ' + em + '\n\n' + (n || '(no note provided)')
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'Send failed' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ error: 'Send failed' });
  }
}
