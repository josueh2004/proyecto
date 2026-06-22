'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function VendedorPedidosPage() {
  const [pedidos, setPedidos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      const { data } = await supabase
        .from('pedidos')
        .select('*, clientes(nombre)')
        .order('id', { ascending: false })  // Los más recientes primero
      setPedidos(data || [])
      setLoading(false)
    }
    cargar()
  }, [])

  if (loading) return <div className="p-4">Cargando...</div>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">📦 Pedidos</h1>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Número</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Cliente</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Total</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pedidos.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{p.id}</td>
                  <td className="px-4 py-3 text-sm font-medium">#{p.numero}</td>
                  <td className="px-4 py-3 text-sm">{p.clientes?.nombre || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm font-bold text-rose-500">${p.total}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      p.estado === 'Pagado' ? 'bg-green-100 text-green-700' :
                      p.estado === 'Pendiente' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {p.estado || 'Pendiente'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}