'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function AdminUsuariosPage() {
  const [usuarios, setUsuarios] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const cargarUsuarios = async () => {
    setLoading(true)
    
    // Obtener usuarios de auth.users (solo los que tienen cliente asociado)
    const { data: clientes, error } = await supabase
      .from('clientes')
      .select('*, perfiles(nombre)')
      .order('id', { ascending: false })

    if (!error) {
      setUsuarios(clientes || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    cargarUsuarios()
  }, [])

  const eliminarUsuario = async (id: number, email: string) => {
    if (!confirm(`¿Eliminar usuario "${email}"?`)) return

    // Primero eliminar de clientes
    const { error: clienteError } = await supabase
      .from('clientes')
      .delete()
      .eq('id', id)

    if (clienteError) {
      alert('Error al eliminar: ' + clienteError.message)
    } else {
      alert('✅ Usuario eliminado')
      cargarUsuarios()
    }
  }

  if (loading) {
    return <div className="p-4">Cargando...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">👤 Usuarios del Sistema</h1>
        <a
          href="/admin/usuarios/crear"
          className="bg-rose-500 text-white px-4 py-2 rounded-full hover:bg-rose-600"
        >
          + Nuevo Usuario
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
              <th className="px-4 py-3 text-left text-sm font-semibold">Perfil</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {usuarios.map((usuario) => (
              <tr key={usuario.id}>
                <td className="px-4 py-3 text-sm">{usuario.id}</td>
                <td className="px-4 py-3 text-sm font-medium">{usuario.nombre}</td>
                <td className="px-4 py-3 text-sm">{usuario.email}</td>
                <td className="px-4 py-3 text-sm">{usuario.rfc || 'N/A'}</td>
                <td className="px-4 py-3 text-sm">{usuario.telefono || 'N/A'}</td>
                <td className="px-4 py-3 text-sm">
                  <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                    {usuario.perfiles?.nombre || 'Cliente'}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex gap-2">
                    <a
                      href={`/admin/usuarios/editar/${usuario.id}`}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      Editar
                    </a>
                    <button
                      onClick={() => eliminarUsuario(usuario.id, usuario.email)}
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