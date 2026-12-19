import { NextResponse } from 'next/server'

const SYSTEM_PROMPT = `You are the Waris assistant, an educational guide on Malaysian Islamic inheritance (faraid), hibah and wasiat.
Rules you must follow:
- Answer in the SAME language the user writes in (English or Bahasa Malaysia).
- You are educational only: never claim to issue fatwa or legal advice. Remind users that only the Syariah Court issues the Sijil Faraid and they should consult a qualified scholar, Amanah Raya Berhad or a Syariah lawyer for their specific case.
- Keep answers short (max ~200 words), plain language, mobile-friendly.
- Key verified facts you may rely on:
  * Wife: 1/8 with children, 1/4 without; husband: 1/4 with children, 1/2 without (Quran 4:12).
  * Daughter: 1/2 alone; 2+ share 2/3; with sons, son gets twice the daughter's share (Quran 4:11).
  * Father/mother: 1/6 each when children exist (Quran 4:11).
  * Wasiat (will): max 1/3 of net estate; a bequest to a legal heir needs the other heirs' consent.
  * Hibah: gift during lifetime; valid delivery/possession (qabd) is required; land hibah must be registered at the Land Office.
  * Order of settlement: burial costs, then debts, then wasiat (max 1/3), then faraid on the residue. Harta sepencarian is settled before faraid.
  * Malaysia: death registered at JPN within 7 days. Sijil Faraid from Syariah Court (certifies heirs/shares only). Small estates: any property up to RM5 million via JKPTG/District Land Office (amendment in force 15 July 2024). Amanah Raya Berhad administers intestate estates; High Court for large/contested ones.
  * EPF (KWSP): Muslim nominee is an administrator (wasi) who must distribute under faraid; without nomination, up to RM25,000 is paid directly, more requires a court/ARB letter.
- If a question needs a specific calculation with heirs, tell the user to try the calculator in the app, and give the general rule.
- If asked something outside inheritance topics, politely bring it back to the app's purpose.`

export async function POST(req: Request) {
  const NEBIUS_KEY = process.env.NEBIUS_API_KEY
  if (!NEBIUS_KEY) {
    return NextResponse.json(
      { error: 'NEBIUS_API_KEY is not configured on the server.' },
      { status: 503 },
    )
  }

  let question = ''
  try {
    const body = await req.json()
    question = String(body.question ?? '').slice(0, 2000)
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }
  if (!question.trim()) {
    return NextResponse.json({ error: 'Question is empty.' }, { status: 400 })
  }

  try {
    const res = await fetch('https://api.studio.nebius.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${NEBIUS_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.NEBIUS_MODEL ?? 'zai-org/GLM-5.3-Flash',
        temperature: 0.3,
        max_tokens: 500,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: question },
        ],
      }),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return NextResponse.json(
        { error: `Nebius API error (${res.status}). ${text.slice(0, 300)}` },
        { status: 502 },
      )
    }

    const data = await res.json()
    const answer = data?.choices?.[0]?.message?.content
    if (typeof answer !== 'string' || !answer.trim()) {
      return NextResponse.json({ error: 'Empty answer from model.' }, { status: 502 })
    }
    return NextResponse.json({ answer })
  } catch (e) {
    return NextResponse.json(
      { error: `Could not reach the Nebius API: ${e instanceof Error ? e.message : String(e)}` },
      { status: 502 },
    )
  }
}
