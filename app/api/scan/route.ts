import { NextResponse } from 'next/server'

const MODEL = process.env.NEBIUS_VISION_MODEL ?? 'nvidia/Nemotron-3.5-Super-VL'

const PROMPT = `You extract asset information from photos of Malaysian documents (land titles/geran, vehicle registration cards, bank statements, EPF/KWSP statements, investment statements, sale receipts).
Return ONLY a JSON object (no markdown fences, no commentary) with these fields:
- "name": a short asset name, e.g. "Rumah Taman Jaya" or "Honda City 2020". Use the address/plate/name found in the document.
- "type": exactly one of "Property", "Vehicle", "Cash / Bank", "Investment", "EPF", "Other".
- "value": the estimated value in Malaysian Ringgit as a plain number (no "RM", no commas). If the document shows a balance/price, use it. If only a range, use the midpoint. If unknown, use 0.
- "tag": "in" if this asset would normally be part of a deceased estate, "out" if it is typically held outside the estate (e.g. a document explicitly stating hibah/waqf/amanah). Default "in".
- "notes": one short sentence on what the document is and any uncertainty (in English).`

export async function POST(req: Request) {
  const NEBIUS_KEY = process.env.NEBIUS_API_KEY
  if (!NEBIUS_KEY) {
    return NextResponse.json(
      { error: 'NEBIUS_API_KEY is not configured on the server.' },
      { status: 503 },
    )
  }

  let imageDataUrl = ''
  try {
    const body = await req.json()
    imageDataUrl = String(body.imageDataUrl ?? '')
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }
  if (!imageDataUrl.startsWith('data:image/')) {
    return NextResponse.json({ error: 'No image supplied.' }, { status: 400 })
  }
  if (imageDataUrl.length > 11_000_000) {
    return NextResponse.json({ error: 'Image is too large (max ~6 MB).' }, { status: 413 })
  }

  try {
    const res = await fetch('https://api.studio.nebius.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${NEBIUS_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        max_tokens: 4000,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: PROMPT },
              { type: 'image_url', image_url: { url: imageDataUrl } },
            ],
          },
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
    const raw: string = data?.choices?.[0]?.message?.content ?? ''
    if (!raw.trim()) {
      return NextResponse.json({ error: 'Empty answer from model.' }, { status: 502 })
    }

    // The model may wrap JSON in fences despite instructions; extract the object.
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Could not parse the model answer.' }, { status: 502 })
    }
    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(jsonMatch[0])
    } catch {
      return NextResponse.json({ error: 'Could not parse the model answer.' }, { status: 502 })
    }

    const allowedTypes = ['Property', 'Vehicle', 'Cash / Bank', 'Investment', 'EPF', 'Other']
    const type = allowedTypes.includes(String(parsed.type)) ? String(parsed.type) : 'Other'
    const value = Number(parsed.value)
    const tag = parsed.tag === 'out' ? 'out' : 'in'

    return NextResponse.json({
      name: String(parsed.name ?? '').slice(0, 100) || 'Unnamed asset',
      type,
      value: Number.isFinite(value) && value >= 0 ? Math.round(value * 100) / 100 : 0,
      tag,
      notes: String(parsed.notes ?? '').slice(0, 200),
    })
  } catch (e) {
    return NextResponse.json(
      { error: `Could not reach the Nebius API: ${e instanceof Error ? e.message : String(e)}` },
      { status: 502 },
    )
  }
}
