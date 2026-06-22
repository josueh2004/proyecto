'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function AdminPedidosPage() {
  const [pedidos, setPedidos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const cargarPedidos = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('pedidos')
      .select('*, clientes(nombre, email)')
      .order('id', { ascending: false })

    if (!error) {
      setPedidos(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    cargarPedidos()
  }, [])

  const eliminarPedido = async (id: number) => {
    if (!confirm('¿Eliminar este pedido?')) return

    const { error } = await supabase.from('pedidos').delete().eq('id', id)

    if (error) {
      alert('Error: ' + error.message)
    } else {
      alert('✅ Pedido eliminado')
      cargarPedidos()
    }
  }

  if (loading) return <div className="p-4">Cargando...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">📦 Pedidos</h1>
        <a
          href="/admin/pedidos/crear"
          className="bg-rose-500 text-white px-4 py-2 rounded-full hover:bg-rose-600"
        >
          + Nuevo Pedido
        </a>
      </div>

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
                <th className="px-4 py-3 text-left text-sm font-semibold">Fecha</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pedidos.map((pedido) => (
                <tr key={pedido.id}>
                  <td className="px-4 py-3 text-sm">{pedido.id}</td>
                  <td className="px-4 py-3 text-sm font-medium">#{pedido.numero}</td>
                  <td className="px-4 py-3 text-sm">
                    <div>{pedido.clientes?.nombre || 'N/A'}</div>
                    <div className="text-xs text-gray-400">{pedido.clientes?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-rose-500">${parseFloat(pedido.total || 0).toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      pedido.estado === 'Pagado' ? 'bg-green-100 text-green-700' :
                      pedido.estado === 'Pendiente' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {pedido.estado || 'Pendiente'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {new Date(pedido.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      <a href={`/admin/pedidos/editar/${pedido.id}`} className="text-blue-500 hover:text-blue-700">
                        Editar
                      </a>
                      <button onClick={() => eliminarPedido(pedido.id)} className="text-red-500 hover:text-red-700">
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pedidos.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <p className="text-gray-500">No hay pedidos registrados</p>
        </div>
      )}
    </div>
  )
}