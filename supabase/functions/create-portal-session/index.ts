import Stripe from 'npm:stripe@^22'
import { withSupabase } from 'npm:@supabase/server@^1'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string)

Deno.serve(
  withSupabase({ auth: 'user' }, async (req, ctx) => {
    // 1. Obtenemos el usuario autenticado desde Supabase
    const { data: { user } } = await ctx.supabase.auth.getUser()
    if (!user || !user.email) {
      return new Response('No autorizado', { status: 401 })
    }

    try {
      // 2. Buscamos el cliente en Stripe por email
      const customers = await stripe.customers.list({ email: user.email, limit: 1 })
      
      if (customers.data.length === 0) {
        return new Response('No se encontró cliente en Stripe', { status: 404 })
      }

      const customerId = customers.data[0].id

      // 3. Creamos la sesión del portal
      const portalSession = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: 'https://spinsdrill.com/app/index.html', // A dónde vuelve al cerrar
      })

      // 4. Devolvemos la URL para que la app redirija
      return Response.json({ url: portalSession.url })
    } catch (error: any) {
      console.error('Error creando sesión de portal:', error)
      return new Response(error.message, { status: 500 })
    }
  })
)