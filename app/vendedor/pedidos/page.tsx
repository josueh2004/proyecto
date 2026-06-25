// 📁 app/vendedor/pedidos/page.tsx
'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function VendedorPedidosPage() {
  const [pedidos, setPedidos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const cargarPedidos = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('pedidos')
      .select('*, clientes(nombre)')
      .order('id', { ascending: false }) // Los más recientes primero
    setPedidos(data || [])
    setLoading(false)
  }

  useEffect(() => {
    cargarPedidos()
  }, [])

  const eliminarPedido = async (id: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este pedido?')) return

    const { error } = await supabase
      .from('pedidos')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Error: ' + error.message)
    } else {
      alert('✅ Pedido eliminado')
      cargarPedidos()
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-gray-50/50 rounded-2xl">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500 mb-3"></div>
        <p className="text-gray-500 font-medium">Cargando transacciones...</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
        <h1 className="text-2xl font-black text-slate-800">📦 Gestión de Pedidos</h1>
        <p className="text-slate-500 text-sm mt-0.5">Monitorea, actualiza y administra las compras registradas en el sistema.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Número</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-semibold">
              {pedidos.length > 0 ? (
                pedidos.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition duration-150">
                    <td className="px-6 py-4 text-slate-400 font-mono">#{p.id}</td>
                    <td className="px-6 py-4 text-slate-800 font-bold">#{p.numero}</td>
                    <td className="px-6 py-4 text-slate-600">{p.clientes?.nombre || 'N/A'}</td>
                    <td className="px-6 py-4 text-rose-500 font-extrabold">${parseFloat(p.total || 0).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold inline-block ${
                        p.estado === 'Pagado' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        p.estado === 'Pendiente' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                        'bg-rose-50 text-rose-700 border border-rose-100'
                      }`}>
                        {p.estado || 'Pendiente'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-xs">
                      {p.created_at ? new Date(p.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-3">
                        <a
                          href={`/vendedor/pedidos/editar/${p.id}`}
                          className="border border-blue-500 text-blue-600 hover:bg-blue-50 font-bold px-3 py-1.5 rounded-lg text-xs transition duration-150"
                        >
                          ✏️ Editar
                        </a>
                        <button
                          onClick={() => eliminarPedido(p.id)}
                          className="border border-rose-500 text-rose-600 hover:bg-rose-50 font-bold px-3 py-1.5 rounded-lg text-xs transition duration-150 cursor-pointer"
                        >
                          🗑️ Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-medium bg-white">
                    No hay pedidos registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}