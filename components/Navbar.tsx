'use client'

import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Cartlcon from '@/components/Cartlcon'
import { useWishlistStore } from '@/store/wishlistStore'

// Componente del buscador flotante
function BuscadorFlotante({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [busqueda, setBusqueda] = useState('')
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (busqueda.trim()) {
      router.push(`/buscar?q=${encodeURIComponent(busqueda)}`)
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-start justify-center pt-28 transition-all duration-300">
      <div className="bg-white/95 rounded-3xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden border border-rose-100 transform scale-100 transition-all duration-300">
        <div className="flex justify-between items-center px-6 py-4 border-b border-rose-50 bg-gradient-to-r from-rose-50/50 to-white">
          <h2 className="text-xl font-bold text-rose-500 flex items-center gap-2">
            <span>🔍</span> Buscar juguetes
          </h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-rose-500 transition-colors w-8 h-8 rounded-full hover:bg-rose-50 flex items-center justify-center text-xl font-semibold cursor-pointer"
          >
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="¿Qué juguete buscas?..."
            className="w-full border-2 border-rose-100 rounded-2xl px-5 py-4 text-lg focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 transition-all placeholder:text-gray-400"
            autoFocus
          />
          <button
            type="submit"
            className="mt-4 w-full bg-rose-500 text-white py-4 rounded-2xl font-bold hover:bg-rose-600 active:scale-[0.98] transition-all shadow-md shadow-rose-200 hover:shadow-lg hover:shadow-rose-300 cursor-pointer"
          >
            Buscar Juguetes
          </button>
        </form>
      </div>
    </div>
  )
}

export default function Navbar() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [cliente, setCliente] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [buscadorAbierto, setBuscadorAbierto] = useState(false)
  const [mounted, setMounted] = useState(false)

  const wishlistCount = useWishlistStore((state) => state.items.length)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user?.email) {
        const { data: clienteData } = await supabase
          .from('clientes')
          .select('*, perfiles(nombre)')
          .eq('email', user.email)
          .maybeSingle()
        setCliente(clienteData)
      }
      setLoading(false)
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user || null)
      if (session?.user?.email) {
        const { data: clienteData } = await supabase
          .from('clientes')
          .select('*, perfiles(nombre)')
          .eq('email', session.user.email)
          .maybeSingle()
        setCliente(clienteData)
      } else {
        setCliente(null)
      }
      router.refresh()
    })
    return () => subscription.unsubscribe()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const rolId = cliente?.idperfil
  const nombreUsuario = cliente?.nombre || user?.email?.split('@')[0] || 'Usuario'

  let menuItems: { href: string; label: string }[] = []
  if (rolId === 1) {
    menuItems = [
      { href: "/admin/perfiles", label: "👥 Perfiles" },
      { href: "/admin/usuarios", label: "👤 Usuarios" },
      { href: "/admin/clientes", label: "📇 Clientes" },
      { href: "/admin/pedidos", label: "📦 Pedidos" },
      { href: "/admin/facturas", label: "🧾 Facturas" },
      { href: "/admin", label: "📊 Dashboard" },
      { href: "/admin/productos", label: "🧸 Admin Juguetes" },
    ]
  } else if (rolId === 2) {
    menuItems = [
      { href: "/vendedor/clientes", label: "📇 Clientes" },
      { href: "/vendedor/pedidos", label: "📦 Pedidos" },
      { href: "/vendedor/facturas", label: "🧾 Facturas" },
    ]
  } else if (rolId === 3) {
    menuItems = [
      { href: "/supervisor", label: "📊 Dashboard" },
    ]
  } else if (rolId === 4) {
    menuItems = [
      { href: "/acerca", label: "📖 Acerca de" },
      { href: "/facturas", label: "🧾 Mis Facturas" },
    ]
  }

  return (
    <>
      <BuscadorFlotante isOpen={buscadorAbierto} onClose={() => setBuscadorAbierto(false)} />
      
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-lg text-slate-800 border-b border-rose-100/50 shadow-sm transition-all duration-300">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-center h-16 gap-6">
            
            {/* Logo */}
            <Link href="/" className="text-2xl font-black text-rose-500 flex items-center gap-2 hover:scale-105 transition-transform">
              <span className="text-3xl">🎈</span>
              <span className="bg-gradient-to-r from-rose-50 to-pink-500 bg-clip-text text-transparent">Juguetería Feliz</span>
            </Link>

            {/* Enlaces principales */}
            <div className="hidden md:flex items-center gap-8 font-medium">
              <Link href="/" className="hover:text-rose-500 transition-colors py-2 border-b-2 border-transparent hover:border-rose-500">Inicio</Link>
              <Link href="/productos/ninos" className="hover:text-rose-500 transition-colors py-2 border-b-2 border-transparent hover:border-rose-500 flex items-center gap-1">
                <span>🧸</span> Niños
              </Link>
              <Link href="/productos/ninas" className="hover:text-rose-500 transition-colors py-2 border-b-2 border-transparent hover:border-rose-500 flex items-center gap-1">
                <span>🎀</span> Niñas
              </Link>
            </div>

            {/* Acciones */}
            <div className="flex items-center gap-4">
              {/* Buscador */}
              <button 
                onClick={() => setBuscadorAbierto(true)} 
                className="w-10 h-10 rounded-full flex items-center justify-center bg-rose-50 text-rose-500 hover:bg-rose-100 hover:scale-105 active:scale-95 transition-all text-lg cursor-pointer border border-rose-100/30"
                title="Buscar juguetes"
              >
                🔍
              </button>

              {/* Elementos condicionales post-mounted */}
              {mounted && (
                <>
                  {/* Favoritos - Solo para Clientes (rolId 4) y Visitantes invitados */}
                  {(!user || cliente?.idperfil === 4) && (
                    <Link href="/favoritos" className="relative hover:scale-105 active:scale-95 transition-transform flex items-center justify-center w-10 h-10 rounded-full bg-rose-50/50 border border-rose-100/10 text-lg cursor-pointer" title="Mis Favoritos">
                      <span className="text-xl select-none">❤️</span>
                      {wishlistCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-yellow-400 text-rose-700 text-[10px] font-black rounded-full h-5 w-5 flex items-center justify-center shadow-sm">
                          {wishlistCount}
                        </span>
                      )}
                    </Link>
                  )}

                  {/* Carrito - solo para clientes */}
                  {user && cliente?.idperfil === 4 && (
                    <div className="hover:scale-105 active:scale-95 transition-transform">
                      <Cartlcon />
                    </div>
                  )}

                  {/* Menú según rol */}
                  {user && menuItems.length > 0 && (
                    <div className="relative group">
                      <button className="flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-full font-bold hover:bg-rose-100 transition-all border border-rose-100/50 cursor-pointer">
                        <span>📋</span>
                        {rolId === 4 ? nombreUsuario : (rolId === 1 ? 'Admin' : rolId === 2 ? 'Ventas' : 'Supervisor')}
                        <span className="text-xs opacity-60">▼</span>
                      </button>
                      <div className="absolute hidden group-hover:block bg-white text-gray-800 rounded-2xl shadow-xl py-3 w-56 z-50 right-0 mt-1 border border-slate-100 overflow-hidden animate-fade-in">
                        <div className="px-4 py-2 border-b border-slate-50 mb-2">
                          <p className="text-xs text-gray-400">Sesión activa como</p>
                          <p className="text-sm font-bold truncate text-slate-700">{nombreUsuario}</p>
                        </div>
                        {menuItems.map((item, idx) => (
                          <Link key={idx} href={item.href} className="flex items-center gap-2 px-4 py-2.5 hover:bg-rose-50 hover:text-rose-600 font-medium transition-colors text-sm">
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cerrar Sesión */}
                  {user && (
                    <button 
                      onClick={handleLogout} 
                      className="hidden sm:inline-block bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 px-4 py-2 rounded-full font-semibold transition-all text-sm cursor-pointer border border-slate-200/50"
                    >
                      Cerrar Sesión
                    </button>
                  )}

                  {/* Login/Registro */}
                  {!user && (
                    <div className="flex items-center gap-3">
                      <Link href="/login" className="text-slate-600 hover:text-rose-500 font-semibold px-3 py-2 transition-colors">
                        Login
                      </Link>
                      <Link href="/register" className="bg-rose-500 text-white hover:bg-rose-600 font-bold px-4 py-2 rounded-full transition-all shadow-md shadow-rose-200 hover:shadow-lg">
                        Registro
                      </Link>
                    </div>
                  )}
                </>
              )}

              {/* SSR Placeholder / No mounted */}
              {!mounted && (
                <div className="flex items-center gap-3">
                  <Link href="/login" className="text-slate-600 hover:text-rose-500 font-semibold px-3 py-2 transition-colors">
                    Login
                  </Link>
                  <Link href="/register" className="bg-rose-500 text-white hover:bg-rose-600 font-bold px-4 py-2 rounded-full transition-all shadow-md shadow-rose-200 hover:shadow-lg">
                    Registro
                  </Link>
                </div>
              )}

            </div>
          </div>

          {/* Menú de navegación móvil rápido */}
          <div className="flex md:hidden items-center justify-center gap-6 py-2 border-t border-rose-50/50 text-sm font-medium">
            <Link href="/" className="hover:text-rose-500 transition-colors">Inicio</Link>
            <Link href="/productos/ninos" className="hover:text-rose-500 transition-colors flex items-center gap-1">🧸 Niños</Link>
            <Link href="/productos/ninas" className="hover:text-rose-500 transition-colors flex items-center gap-1">🎀 Niñas</Link>
          </div>
        </div>
      </nav>
    </>
  )
}
