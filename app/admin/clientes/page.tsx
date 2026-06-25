'use client'

import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function AdminClientesPage() {
  const router = useRouter()
  const [clientes, setClientes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const cargarClientes = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .eq('idperfil', 4)
      .order('id', { ascending: false })

    if (!error) {
      setClientes(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    cargarClientes()
  }, [])

  const eliminarCliente = async (id: number) => {
    if (!confirm('¿Eliminar este cliente?')) return

    const { error } = await supabase
      .from('clientes')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Error al eliminar: ' + error.message)
    } else {
      alert('✅ Cliente eliminado')
      cargarClientes() // Recargar lista
    }
  }

  if (loading) {
    return <div className="p-4">Cargando...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">👥 Clientes</h1>
        <a
          href="/admin/clientes/crear"
          className="bg-rose-500 text-white px-4 py-2 rounded-full hover:bg-rose-600"
        >
          + Nuevo Cliente
        </a>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Email</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">RFC</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Teléfono</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {clientes.map((cliente) => (
              <tr key={cliente.id}>
                <td className="px-4 py-3 text-sm">{cliente.id}</td>
                <td className="px-4 py-3 text-sm font-medium">{cliente.nombre}</td>
                <td className="px-4 py-3 text-sm">{cliente.email}</td>
                <td className="px-4 py-3 text-sm">{cliente.rfc || 'N/A'}</td>
                <td className="px-4 py-3 text-sm">{cliente.telefono || 'N/A'}</td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex gap-2">
                    <a
                      href={`/admin/clientes/editar/${cliente.id}`}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      Editar
                    </a>
                    <button
                      onClick={() => eliminarCliente(cliente.id)}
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
  )
}