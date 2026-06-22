'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

export default function VendedorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const verificarAcceso = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/login?redirect=/vendedor')
        return
      }

      const { data: cliente, error } = await supabase
        .from('clientes')
        .select('idperfil')
        .eq('email', session.user.email)
        .maybeSingle()

      if (error || !cliente || cliente.idperfil !== 2) {
        alert('Acceso denegado: Se requieren permisos de vendedor.')
        router.push('/')
        return
      }

      setLoading(false)
    }

    verificarAcceso()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mb-4"></div>
        <p className="text-gray-500 font-medium animate-pulse">Verificando credenciales de vendedor...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex">
        <aside className="w-64 bg-white shadow-md min-h-screen">
          <div className="p-4 border-b">
            <h2 className="text-xl font-bold text-rose-500">Panel Vendedor</h2>
          </div>
          <nav className="p-4">
            <ul className="space-y-2">
              <li>
                <Link href="/vendedor/clientes" className="block px-4 py-2 rounded hover:bg-rose-50 hover:text-rose-500">
                  📇 Clientes
                </Link>
              </li>
              <li>
                <Link href="/vendedor/pedidos" className="block px-4 py-2 rounded hover:bg-rose-50 hover:text-rose-500">
                  📦 Pedidos
                </Link>
              </li>
              <li>
                <Link href="/vendedor/facturas" className="block px-4 py-2 rounded hover:bg-rose-50 hover:text-rose-500">
                  🧾 Facturas
                </Link>
              </li>
            </ul>
          </nav>
        </aside>

        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}