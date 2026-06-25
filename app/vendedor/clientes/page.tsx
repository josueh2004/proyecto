// 📁 app/vendedor/clientes/page.tsx
'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function VendedorClientesPage() {
  const [clientes, setClientes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const cargarClientes = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('clientes')
      .select('*')
      .eq('idperfil', 4)
      .order('id', { ascending: false }) // Mostrar más recientes primero
    setClientes(data || [])
    setLoading(false)
  }

  useEffect(() => {
    cargarClientes()
  }, [])

  const eliminarCliente = async (id: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este cliente?')) return

    const { error } = await supabase
      .from('clientes')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Error al eliminar: ' + error.message)
    } else {
      alert('✅ Cliente eliminado con éxito')
      cargarClientes()
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-gray-50/50 rounded-2xl">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500 mb-3"></div>
        <p className="text-gray-500 font-medium">Cargando catálogo de clientes...</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-800">📇 Directorio de Clientes</h1>
          <p className="text-slate-500 text-sm mt-0.5">Gestión y registro de cuentas de clientes de la juguetería.</p>
        </div>
        <a
          href="/vendedor/clientes/crear"
          className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-5 py-2.5 rounded-xl shadow-md shadow-rose-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
        >
          ➕ Nuevo Cliente
        </a>
      </div>

      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Nombre</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">RFC</th>
                <th className="px-6 py-4">Teléfono</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-semibold">
              {clientes.length > 0 ? (
                clientes.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition duration-150">
                    <td className="px-6 py-4 text-slate-400 font-mono">#{c.id}</td>
                    <td className="px-6 py-4 text-slate-800 font-bold">{c.nombre}</td>
                    <td className="px-6 py-4 text-slate-500">{c.email}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono">{c.rfc || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-500">{c.telefono || 'N/A'}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-3">
                        <a
                          href={`/vendedor/clientes/editar/${c.id}`}
                          className="border border-blue-500 text-blue-600 hover:bg-blue-50 font-bold px-3 py-1.5 rounded-lg text-xs transition duration-150"
                        >
                          ✏️ Editar
                        </a>
                        <button
                          onClick={() => eliminarCliente(c.id)}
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
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium bg-white">
                    No hay clientes registrados en el sistema.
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