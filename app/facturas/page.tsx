'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type Factura = {
  id: number
  folio: string
  total: number
  created_at: string
}

export default function MisFacturasPage() {
  const router = useRouter()
  const [facturas, setFacturas] = useState<Factura[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const cargarFacturas = async () => {
      setLoading(true)
      setError('')

      try {
        // 1. Obtener la sesión del usuario
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
          router.push('/login?redirect=/facturas')
          return
        }

        // 2. Obtener el id de cliente basado en el email
        const { data: cliente, error: clienteError } = await supabase
          .from('clientes')
          .select('id')
          .eq('email', session.user.email)
          .single()

        if (clienteError || !cliente) {
          throw new Error('No se pudo encontrar tu información de cliente.')
        }

        // 3. Obtener las facturas del cliente
        const { data: facturasData, error: facturasError } = await supabase
          .from('facturas')
          .select('id, folio, total, created_at')
          .eq('cliente_id', cliente.id)
          .order('id', { ascending: false })

        if (facturasError) throw facturasError

        setFacturas(facturasData || [])
      } catch (err: any) {
        console.error('Error al cargar facturas:', err)
        setError(err.message || 'Ocurrió un error al obtener tus facturas.')
      } finally {
        setLoading(false)
      }
    }

    cargarFacturas()
  }, [router])

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-12 text-center max-w-4xl animate-fade-in">
        <div className="bg-white rounded-3xl p-8 shadow-md border border-rose-50/50">
          <p className="text-rose-500 font-bold text-lg animate-bounce">🎈 Cargando tus facturas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-extrabold text-slate-800 flex items-center gap-2">
          <span>🧾</span> Mis Facturas
        </h1>
        <Link 
          href="/" 
          className="bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 px-5 py-2.5 rounded-full font-bold text-sm transition-all border border-slate-200/30 active:scale-95"
        >
          ← Volver al inicio
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-6 font-semibold">
          ⚠️ {error}
        </div>
      )}

      {facturas.length > 0 ? (
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-100/50 border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-black tracking-wider uppercase text-slate-500">Folio</th>
                  <th className="px-6 py-4 text-xs font-black tracking-wider uppercase text-slate-500">Fecha</th>
                  <th className="px-6 py-4 text-xs font-black tracking-wider uppercase text-slate-500">Total</th>
                  <th className="px-6 py-4 text-xs font-black tracking-wider uppercase text-slate-500 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {facturas.map((factura) => (
                  <tr key={factura.id} className="hover:bg-rose-50/20 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-rose-500">{factura.folio}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(factura.created_at).toLocaleDateString('es-MX', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-sm font-extrabold text-slate-800">
                      ${parseFloat(factura.total as any || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      <div className="flex justify-center items-center gap-3">
                        <Link 
                          href={`/facturas/${factura.id}`} 
                          className="bg-rose-50 text-rose-500 hover:bg-rose-100 hover:scale-105 px-4 py-2 rounded-full text-xs font-bold transition-all"
                        >
                          Detalle 🔍
                        </Link>
                        <a 
                          href={`/api/facturas/${factura.id}/pdf`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="bg-blue-50 text-blue-500 hover:bg-blue-100 hover:scale-105 px-4 py-2 rounded-full text-xs font-bold transition-all"
                        >
                          PDF 📄
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 shadow-xl shadow-slate-100/50 border border-slate-100 text-center max-w-md mx-auto mt-12">
          <div className="text-5xl mb-4">🧾</div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">No tienes facturas</h3>
          <p className="text-slate-500 text-sm mb-6">Aún no has realizado compras o no se han generado facturas para tu cuenta.</p>
          <Link 
            href="/" 
            className="bg-rose-500 text-white hover:bg-rose-600 font-bold px-6 py-3 rounded-full transition-all shadow-md shadow-rose-200 hover:shadow-lg active:scale-95 inline-block text-sm"
          >
            Comprar juguetes ahora
          </Link>
        </div>
      )}
    </div>
  )
}
