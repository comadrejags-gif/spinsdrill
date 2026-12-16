// supabase/functions/stripe-webhook/index.ts
import Stripe from 'npm:stripe@^22'
import { withSupabase } from 'npm:@supabase/server@^1'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string)
const cryptoProvider = Stripe.createSubtleCryptoProvider()

export default {
  fetch: withSupabase({ auth: 'none' }, async (req, ctx) => {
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

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      const customerId = session.customer as string
      const customerEmail = session.customer_details?.email

      if (customerEmail) {
        const { error } = await ctx.supabaseAdmin
  .from('profiles')
  .update({ 
    subscription_status: 'active',
    stripe_customer_id: customerId,
    has_used_trial: true // <-- MARCAR AL USUARIO
  })
  .eq('email', customerEmail);

        if (error) {
          console.error('❌ Error actualizando Supabase:', error)
        } else {
          console.log(`✅ Usuario ${customerEmail} actualizado a activo con customer_id ${customerId}.`)
        }
      }
    }

    return Response.json({ received: true })
  }),
}