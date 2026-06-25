'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function AdminUsuariosPage() {
  const [usuarios, setUsuarios] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Estado para la pestaña activa
  const [activeTab, setActiveTab] = useState<'admin' | 'supervisor' | 'vendedor' | 'cliente'>('admin')

  const cargarUsuarios = async () => {
    setLoading(true)
    
    // Obtener todos los usuarios de la tabla de clientes con sus perfiles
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

  // Filtrar los usuarios por cada rol
  const admins = usuarios.filter(u => u.idperfil === 1)
  const vendedores = usuarios.filter(u => u.idperfil === 2)
  const supervisores = usuarios.filter(u => u.idperfil === 3)
  const clientesList = usuarios.filter(u => u.idperfil === 4)

  const getActiveList = () => {
    switch (activeTab) {
      case 'admin': return admins
      case 'supervisor': return supervisores
      case 'vendedor': return vendedores
      case 'cliente': return clientesList
      default: return []
    }
  }

  const getBadgeStyle = (idperfil: number) => {
    switch (idperfil) {
      case 1: return 'bg-rose-50 text-rose-600 border border-rose-100'
      case 2: return 'bg-emerald-50 text-emerald-600 border border-emerald-100'
      case 3: return 'bg-blue-50 text-blue-600 border border-blue-100'
      case 4: return 'bg-purple-50 text-purple-600 border border-purple-100'
      default: return 'bg-slate-50 text-slate-600 border border-slate-100'
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-gray-50/50 rounded-2xl">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500 mb-3"></div>
        <p className="text-gray-500 font-medium">Cargando directorio de usuarios...</p>
      </div>
    )
  }

  const activeUsuarios = getActiveList()

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
      
      {/* Encabezado */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-800">👤 Usuarios del Sistema</h1>
          <p className="text-slate-500 text-sm mt-0.5">Gestión y control de acceso de todas las cuentas registradas.</p>
        </div>
        <a
          href="/admin/usuarios/crear"
          className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-5 py-2.5 rounded-xl shadow-md shadow-rose-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 text-sm"
        >
          ➕ Nuevo Usuario
        </a>
      </div>

      {/* Selector de pestañas */}
      <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('admin')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
            activeTab === 'admin'
              ? 'bg-white text-rose-500 shadow-sm shadow-slate-200'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          🔑 Administradores
          <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === 'admin' ? 'bg-rose-50 text-rose-500' : 'bg-slate-200 text-slate-600'}`}>
            {admins.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('supervisor')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
            activeTab === 'supervisor'
              ? 'bg-white text-blue-600 shadow-sm shadow-slate-200'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          📊 Supervisores
          <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === 'supervisor' ? 'bg-blue-50 text-blue-600' : 'bg-slate-200 text-slate-600'}`}>
            {supervisores.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('vendedor')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
            activeTab === 'vendedor'
              ? 'bg-white text-emerald-600 shadow-sm shadow-slate-200'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          💼 Vendedores
          <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === 'vendedor' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 text-slate-600'}`}>
            {vendedores.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('cliente')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
            activeTab === 'cliente'
              ? 'bg-white text-purple-600 shadow-sm shadow-slate-200'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          🛍️ Clientes
          <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === 'cliente' ? 'bg-purple-50 text-purple-600' : 'bg-slate-200 text-slate-600'}`}>
            {clientesList.length}
          </span>
        </button>
      </div>

      {/* Tabla del rol activo */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Nombre</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">RFC</th>
                <th className="px-6 py-4">Teléfono</th>
                <th className="px-6 py-4">Perfil</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-semibold">
              {activeUsuarios.length > 0 ? (
                activeUsuarios.map((usuario) => (
                  <tr key={usuario.id} className="hover:bg-slate-50/50 transition duration-150">
                    <td className="px-6 py-4 text-slate-400 font-mono">#{usuario.id}</td>
                    <td className="px-6 py-4 text-slate-800 font-bold">{usuario.nombre}</td>
                    <td className="px-6 py-4 text-slate-500">{usuario.email}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono">{usuario.rfc || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-500">{usuario.telefono || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${getBadgeStyle(usuario.idperfil)}`}>
                        {usuario.perfiles?.nombre || 'Cliente'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-3">
                        <a
                          href={`/admin/usuarios/editar/${usuario.id}`}
                          className="border border-blue-500 text-blue-600 hover:bg-blue-50 font-bold px-3 py-1.5 rounded-lg text-xs transition duration-150"
                        >
                          ✏️ Editar
                        </a>
                        <button
                          onClick={() => eliminarUsuario(usuario.id, usuario.email)}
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
                    No hay usuarios registrados en este rol.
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