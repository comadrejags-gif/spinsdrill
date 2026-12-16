import Stripe from 'npm:stripe@^22'
import { withSupabase } from 'npm:@supabase/server@^1'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string)

Deno.serve(
  withSupabase({ auth: 'user' }, async (req, ctx) => {
    const { data: { user } } = await ctx.supabase.auth.getUser()
    if (!user) {
      return new Response('No autorizado', { status: 401 })
    }

    try {
      // 1. Leer el stripe_customer_id desde la tabla profiles
      const { data: profile, error: profileError } = await ctx.supabase
        .from('profiles')
        .select('stripe_customer_id')
        .eq('id', user.id)
        .single()

      if (profileError || !profile?.stripe_customer_id) {
        return new Response('No se encontró cliente de Stripe para este usuario', { status: 404 })
      }

      // 2. Crear la sesión del portal con ese customer_id
      const portalSession = await stripe.billingPortal.sessions.create({
        customer: profile.stripe_customer_id,
        return_url: 'https://spinsdrill.com/app/index.html',
      })

      return Response.json({ url: portalSession.url })
    } catch (error: any) {
      console.error('Error creando sesión de portal:', error)
      return new Response(error.message, { status: 500 })
    }
  })
)