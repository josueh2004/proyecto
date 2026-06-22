import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(req: NextRequest) {
  let response = NextResponse.next()

  // Crear cliente de Supabase optimizado para el Proxy/Middleware
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            req.cookies.set(name, value)
          })
          response = NextResponse.next()
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // Obtener sesión
  const { data: { session } } = await supabase.auth.getSession()
  const path = req.nextUrl.pathname

  // Rutas públicas que no requieren autenticación
  const publicPaths = ['/login', '/register', '/', '/productos', '/buscar', '/acerca']
  const isPublicPath = publicPaths.some(p => path === p || path.startsWith(p))

  // 1. Si no hay sesión y se intenta acceder a una ruta privada
  if (!session && !isPublicPath) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('redirect', path)
    return NextResponse.redirect(loginUrl)
  }

  // 2. Si hay sesión y se intenta ingresar a login/registro, redirigir a Home
  if (session && (path === '/login' || path === '/register')) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  // 3. Si hay sesión, verificar los roles para las secciones protegidas
  if (session) {
    const { data: cliente } = await supabase
      .from('clientes')
      .select('idperfil')
      .eq('email', session.user.email)
      .maybeSingle()

    const idperfil = cliente?.idperfil

    // A. Área de Administrador
    if (path.startsWith('/admin') && idperfil !== 1) {
      return NextResponse.redirect(new URL('/', req.url))
    }

    // B. Área de Vendedor
    if (path.startsWith('/vendedor') && idperfil !== 2) {
      return NextResponse.redirect(new URL('/', req.url))
    }

    // C. Área de Supervisor
    if (path.startsWith('/supervisor') && idperfil !== 3) {
      return NextResponse.redirect(new URL('/', req.url))
    }

    // D. Área de Cliente (Checkout, Mis Facturas y Favoritos)
    if ((path.startsWith('/checkout') || path.startsWith('/facturas') || path.startsWith('/favoritos')) && idperfil !== 4) {
      return NextResponse.redirect(new URL('/', req.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
