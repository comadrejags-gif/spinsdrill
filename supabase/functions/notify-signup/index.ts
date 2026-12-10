// supabase/functions/notify-signup/index.ts
import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0'
import { Resend } from 'npm:resend'

const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string)
const hookSecret = (Deno.env.get('SEND_EMAIL_HOOK_SECRET') as string).replace('v1,whsec_', '')

// ⚠️ CAMBIA ESTO POR TU EMAIL
const ADMIN_EMAIL = 'spinsdrill@gmail.com' 

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('not allowed', { status: 400 })
  }

  const payload = await req.text()
  const headers = Object.fromEntries(req.headers)
  const wh = new Webhook(hookSecret)

  try {
    const { user, email_data } = wh.verify(payload, headers) as {
      user: { email: string; user_metadata?: any }
      email_data: { email_action_type: string }
    }

    // Solo nos interesa cuando el tipo de acción es "signup"
    if (email_data.email_action_type === 'signup') {
      const { error } = await resend.emails.send({
        from: 'Spins Drill <onboarding@resend.dev>', // Cámbialo cuando verifiques tu dominio
        to: [ADMIN_EMAIL],
        subject: '🚀 Nuevo registro en Spins Drill',
        html: `
          <h2>¡Nuevo usuario registrado!</h2>
          <p><strong>Email:</strong> ${user.email}</p>
          <p><strong>Nombre:</strong> ${user.user_metadata?.first_name || 'No especificado'}</p>
          <p><strong>Nivel:</strong> ${user.user_metadata?.poker_level || 'No especificado'}</p>
          <p><strong>Fecha:</strong> ${new Date().toLocaleString()}</p>
        `,
      })

      if (error) {
        throw error
      }
    }
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: {
          http_code: error.code,
          message: error.message,
        },
      }),
      {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  }

  const responseHeaders = new Headers()
  responseHeaders.set('Content-Type', 'application/json')
  return new Response(JSON.stringify({}), {
    status: 200,
    headers: responseHeaders,
  })
})