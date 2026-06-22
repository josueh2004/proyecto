'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function AdminFacturasPage() {
  const [facturas, setFacturas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const cargarFacturas = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('facturas')
      .select('*, clientes(nombre, email, rfc)')
      .order('id', { ascending: false })

    if (!error) {
      setFacturas(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    cargarFacturas()
  }, [])

  const eliminarFactura = async (id: number) => {
    if (!confirm('¿Eliminar esta factura?')) return

    const { error } = await supabase.from('facturas').delete().eq('id', id)

    if (error) {
      alert('Error: ' + error.message)
    } else {
      alert('✅ Factura eliminada')
      cargarFacturas()
    }
  }

  // 🔥 Función para exportar todas las facturas
  const exportarTodasPDF = () => {
    window.open('/api/facturas/export', '_blank')
  }

  // 🔥 Función para ver una factura individual
  const verFacturaPDF = (id: number) => {
    window.open(`/api/facturas/${id}/pdf`, '_blank')
  }

  if (loading) return <div className="p-4">Cargando...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">🧾 Facturas</h1>
        <div className="flex gap-3">
          {/* 🔥 Botón para exportar todas */}
          <button
            onClick={exportarTodasPDF}
            className="bg-blue-500 text-white px-4 py-2 rounded-full hover:bg-blue-600 transition"
          >
            📄 Exportar todas a PDF
          </button>
          <a
            href="/admin/facturas/crear"
            className="bg-rose-500 text-white px-4 py-2 rounded-full hover:bg-rose-600"
          >
            + Nueva Factura
          </a>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Folio</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Cliente</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">RFC</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Total</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Fecha</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {facturas.map((factura) => (
                <tr key={factura.id}>
                  <td className="px-4 py-3 text-sm">{factura.id}</td>
                  <td className="px-4 py-3 text-sm font-medium">{factura.folio}</td>
                  <td className="px-4 py-3 text-sm">
                    <div>{factura.clientes?.nombre || 'N/A'}</div>
                    <div className="text-xs text-gray-400">{factura.clientes?.email}</div>
                   </td>
                  <td className="px-4 py-3 text-sm">{factura.clientes?.rfc || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm font-bold text-rose-500">
                    ${parseFloat(factura.total || 0).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {new Date(factura.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      {/* 🔥 Botón PDF individual */}
                      <button
                        onClick={() => verFacturaPDF(factura.id)}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        PDF
                      </button>
                      <a
                        href={`/admin/facturas/editar/${factura.id}`}
                        className="text-green-500 hover:text-green-700"
                      >
                        Editar
                      </a>
                      <button
                        onClick={() => eliminarFactura(factura.id)}
                        className="text-red-500 hover:text-red-700"
                      >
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

      {facturas.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <p className="text-gray-500">No hay facturas registradas</p>
        </div>
      )}
    </div>
  )
}