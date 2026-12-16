// supabase/functions/stripe-webhook/index.ts
import Stripe from 'npm:stripe@^22'
import { withSupabase } from 'npm:@supabase/server@^1'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string)
// Necesario para verificar la firma en Deno
const cryptoProvider = Stripe.createSubtleCryptoProvider()

export default {
  fetch: withSupabase({ auth: 'none' }, async (req, ctx) => {
    const signature = req.headers.get('Stripe-Signature')
    // ¡Importante! Usar .text() para obtener el cuerpo crudo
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
    } catch (err) {
      console.error('❌ Error de firma:', err.message)
      return new Response(err.message, { status: 400 })
    }

    console.log(`🔔 Evento recibido: ${event.type}`)

    // Manejar el evento de suscripción
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      
      // El email del cliente que pagó
      const customerId = session.customer as string; // ID de cliente de Stripe
      const customerEmail = session.customer_details?.email
      
      // Stripe envía el ID del cliente, pero para tu caso, 
      // es más fácil buscar por email o por el ID de cliente que guardes.
      // Si en el metadata de la sesión guardaste el user_id, lo usas.
      // Si no, usamos el email para actualizar.
      
      if (customerEmail) {
        // Actualizamos la tabla 'profiles' donde el email coincida
        const { error } = await ctx.supabaseAdmin
          .from('profiles')
          .update({ subscription_status: 'active',stripe_customer_id: customerId }) // O 'trialing' si aún está en trial
          .eq('email', customerEmail)

        if (error) {
          console.error('❌ Error actualizando Supabase:', error)
        } else {
          console.log(`✅ Usuario ${customerEmail} actualizado a activo.`)
        }
      }
    }

    return Response.json({ received: true })
  }),
}