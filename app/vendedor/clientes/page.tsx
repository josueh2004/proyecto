'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function VendedorClientesPage() {
  const [clientes, setClientes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      const { data } = await supabase
        .from('clientes')
        .select('*')
        .order('id', { ascending: true })  // Ordenar por ID ascendente
      setClientes(data || [])
      setLoading(false)
    }
    cargar()
  }, [])

  if (loading) return <div className="p-4">Cargando...</div>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">📇 Clientes</h1>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Nombre</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Email</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">RFC</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Teléfono</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {clientes.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{c.id}</td>
                  <td className="px-4 py-3 text-sm font-medium">{c.nombre}</td>
                  <td className="px-4 py-3 text-sm">{c.email}</td>
                  <td className="px-4 py-3 text-sm">{c.rfc || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm">{c.telefono || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}