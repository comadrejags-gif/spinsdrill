// supabase/functions/stripe-webhook/index.ts
import Stripe from 'npm:stripe@^22'
import { withSupabase } from 'npm:@supabase/server@^1'
import { Resend } from 'npm:resend'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string)
const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string)

// Necesario para verificar la firma en Deno
const cryptoProvider = Stripe.createSubtleCryptoProvider()

Deno.serve(
  withSupabase({ auth: 'none' }, async (req, ctx) => {
    const signature = req.headers.get('Stripe-Signature')
    const body = await req.text()

    let event
    try {
      event = await stripe.webhooks.constructEventAsync(
        body,
        signature!,
        Deno.env.get('STRIPE_WEBHOOK_SECRET')!,
        undefined,
        cryptoProvider
      )
    } catch (err: any) {
      console.error('❌ Error de firma:', err.message)
      return new Response(err.message, { status: 400 })
    }

    console.log(`🔔 Evento recibido: ${event.type}`)

    // Manejar el evento de suscripción
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      
      const customerEmail = session.customer_details?.email
      const customerName = session.customer_details?.name || 'Usuario'
      
      if (customerEmail) {
        // 1. Actualizar Supabase
        const { data, error } = await ctx.supabaseAdmin
          .from('profiles')
          .update({ subscription_status: 'active' })
          .eq('email', customerEmail)
          .select() // Añadimos select() para saber si el usuario ya existía o es nuevo

        if (error) {
          console.error('❌ Error actualizando Supabase:', error)
        } else {
          console.log(`✅ Usuario ${customerEmail} actualizado a activo.`)
          
          // 2. Lógica para diferenciar asunto
          let subject = `Suscripción: ${customerEmail}`
          
          // Si data está vacío, significa que el usuario acaba de registrarse y suscribirse
          // Si data tiene datos, significa que era un usuario que ya existía y se acaba de suscribir
          if (!data || data.length === 0) {
            subject = `Nuevo Usuario y Suscripción: ${customerEmail}`
          } else {
            // 👈 AQUÍ PUEDES CAMBIAR EL ASUNTO SI ERA UN USUARIO EXISTENTE QUE SE SUSCRIBIÓ
            subject = `Usuario ${customerEmail} Suscrito`
          }

          // 3. Enviar correo de alerta
          try {
            await resend.emails.send({
              from: 'Spins Drill <onboarding@resend.dev>',
              to: ['spinsdrill@gmail.com'], // Tu dirección de alertas
              subject: subject,
              html: `
                <h2>¡Alerta en Spins Drill!</h2>
                <p><strong>Email del cliente:</strong> ${customerEmail}</p>
                <p><strong>Nombre:</strong> ${customerName}</p>
                <p><strong>Fecha:</strong> ${new Date().toLocaleString()}</p>
                <p><strong>Importe:</strong> ${session.amount_total ? (session.amount_total / 100).toFixed(2) + ' €' : 'Prueba de 7 días'}</p>
                <p><strong>Tipo:</strong> ${data && data.length > 0 ? 'Usuario Existente Suscrito' : 'Nuevo Registro + Suscripción'}</p>
              `,
            });
            console.log('📧 Correo de alerta enviado.');
          } catch (emailError) {
            console.error('❌ Error enviando correo de alerta:', emailError);
          }
        }
      }
    }

    return Response.json({ received: true })
  })
)