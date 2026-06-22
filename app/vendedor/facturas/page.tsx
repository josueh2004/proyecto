'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function VendedorFacturasPage() {
  const [facturas, setFacturas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      const { data } = await supabase
        .from('facturas')
        .select('*, clientes(nombre)')
        .order('id', { ascending: false })
      setFacturas(data || [])
      setLoading(false)
    }
    cargar()
  }, [])

  if (loading) return <div className="p-4">Cargando...</div>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">🧾 Facturas</h1>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Folio</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Cliente</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Total</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {facturas.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{f.id}</td>
                  <td className="px-4 py-3 text-sm font-medium">{f.folio}</td>
                  <td className="px-4 py-3 text-sm">{f.clientes?.nombre || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm font-bold text-rose-500">${f.total}</td>
                  <td className="px-4 py-3 text-sm">{new Date(f.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}