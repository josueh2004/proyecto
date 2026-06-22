'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminPerfilesPage() {
  const router = useRouter()
  const [perfiles, setPerfiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const cargarPerfiles = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
      .order('id', { ascending: true })

    if (!error) {
      setPerfiles(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    cargarPerfiles()
  }, [])

  const eliminarPerfil = async (id: number, nombre: string) => {
    if (nombre === 'Administrador') {
      alert('No se puede eliminar el perfil de Administrador')
      return
    }
    
    if (!confirm(`¿Eliminar el perfil "${nombre}"?`)) return

    const { error } = await supabase
      .from('perfiles')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Error al eliminar: ' + error.message)
    } else {
      alert('✅ Perfil eliminado')
      cargarPerfiles()
      router.refresh()
    }
  }

  if (loading) {
    return <div className="p-4">Cargando...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">👥 Perfiles (Roles)</h1>
        <a
          href="/admin/perfiles/crear"
          className="bg-rose-500 text-white px-4 py-2 rounded-full hover:bg-rose-600"
        >
          + Nuevo Perfil
        </a>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {perfiles.map((perfil) => (
              <tr key={perfil.id}>
                <td className="px-4 py-3 text-sm">{perfil.id}</td>
                <td className="px-4 py-3 text-sm font-medium">{perfil.nombre}</td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex gap-2">
                    <a
                      href={`/admin/perfiles/editar/${perfil.id}`}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      Editar
                    </a>
                    <button
                      onClick={() => eliminarPerfil(perfil.id, perfil.nombre)}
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