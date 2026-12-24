/**
 * Emails each new website enquiry to the A Studios inbox.
 *
 * The database calls this after every new enquiry, and every six hours to retry anything that did not send. The
 * request carries no enquiry details: this reads the waiting ones from the database itself, so a made-up request
 * cannot make it send anything. Needs the RESEND_API_KEY secret.
 */
declare const Deno: { env: { get(name: string): string | undefined }; serve(handler: (request: Request) => Promise<Response>): void }

interface Enquiry {
  id: string
  created_at: string
  name: string
  email: string
  company: string | null
  phone: string | null
  project_type: string
  timeline: string | null
  current_site: string | null
  details: string
}

// These match the choices in src/lib/webEnquiry.ts.
export const PROJECT_LABELS: Record<string, string> = {
  landing_page: 'A landing page',
  business_site: 'A business website',
  online_store: 'An online store',
  custom_store: 'A custom online store',
  interactive_site: 'An interactive site',
  redesign: 'A redesign',
  other: 'Something else',
}
export const TIMELINE_LABELS: Record<string, string> = {
  asap: 'As soon as possible',
  '1_3_months': '1 to 3 months',
  '3_6_months': '3 to 6 months',
  flexible: 'Flexible',
}

const TIMEOUT_MS = 8000

/** One tidy line, however odd the text someone sent. */
const oneLine = (text: string) => text.replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim()

export function alertEmail(enquiry: Enquiry, canReply = true): { subject: string; text: string } {
  const type = PROJECT_LABELS[enquiry.project_type] ?? enquiry.project_type
  const lines: [string, string | null][] = [
    ['Name', enquiry.name],
    ['Email', enquiry.email],
    ['Phone', enquiry.phone],
    ['What I need', type],
    ['Business name', enquiry.company],
    ['Current website', enquiry.current_site],
    ['Timeline', enquiry.timeline && (TIMELINE_LABELS[enquiry.timeline] ?? enquiry.timeline)],
  ]
  const answers = lines.filter(([, value]) => value?.trim()).map(([label, value]) => `${label}: ${oneLine(value ?? '')}`)
  const sent = new Date(enquiry.created_at).toLocaleString('en-AU', { timeZone: 'Australia/Melbourne', dateStyle: 'full', timeStyle: 'short' })
  return {
    subject: `New enquiry: ${oneLine(enquiry.company?.trim() || enquiry.name).slice(0, 80)} (${type.toLowerCase()})`,
    text: `${answers.join('\n')}\n${enquiry.details}\n\n---\nSent from the form on astudios.au, ${sent}.\n${canReply ? 'Reply to this email to answer them.' : 'Replying will not reach them, so email the address above.'}`,
  }
}

async function callDatabase(name: string, body: object): Promise<unknown> {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`Database call ${name} failed (${response.status})`)
  const text = await response.text()
  return text === '' ? null : JSON.parse(text)
}

async function sendAlert(enquiry: Enquiry, resendKey: string): Promise<void> {
  const send = (withReply: boolean) =>
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
        // Resend ignores a repeat with the same key, so a retry never sends the same alert twice in a day.
        'Idempotency-Key': `enquiry-${enquiry.id}${withReply ? '' : '-plain'}`,
      },
      body: JSON.stringify({
        from: Deno.env.get('ALERT_FROM') ?? 'A Studios website <onboarding@resend.dev>',
        to: [Deno.env.get('ALERT_TO') ?? 'contact@astudios.au'],
        ...(withReply ? { reply_to: enquiry.email } : null),
        ...alertEmail(enquiry, withReply),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  let response = await send(true)
  // An address our form allows but Resend does not must not cost us the enquiry.
  if (response.status === 422) response = await send(false)
  if (!response.ok) throw new Error(`Resend refused the email (${response.status}): ${(await response.text()).slice(0, 300)}`)
}

const answer = (status: number, body: object) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

export async function handle(request: Request): Promise<Response> {
  const callerKey = request.headers.get('x-alert-key')
  if (request.method !== 'POST' || !callerKey) return answer(401, { error: 'Not allowed' })
  try {
    if ((await callDatabase('check_alert_key', { given_key: callerKey })) !== true) return answer(401, { error: 'Not allowed' })

    const resendKey = Deno.env.get('RESEND_API_KEY')
    if (!resendKey) return answer(503, { error: 'RESEND_API_KEY is not set, so alerts are waiting' })

    const waiting = (await callDatabase('claim_enquiry_alerts', {})) as Enquiry[]
    let sent = 0
    for (const enquiry of waiting) {
      try {
        await sendAlert(enquiry, resendKey)
        await callDatabase('mark_enquiry_alert_sent', { enquiry: enquiry.id })
        sent += 1
      } catch (error) {
        // Left unsent, so the next check tries it again.
        console.error(`Alert for enquiry ${enquiry.id} did not send`, error)
      }
    }
    return answer(sent === waiting.length ? 200 : 502, { waiting: waiting.length, sent })
  } catch (error) {
    console.error('Enquiry alerts could not run', error)
    return answer(500, { error: 'Could not run' })
  }
}

Deno.serve(handle)
