'use client'

import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function CrearUsuarioPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [perfiles, setPerfiles] = useState<any[]>([])

  useEffect(() => {
    const cargarPerfiles = async () => {
      const { data, error } = await supabase
        .from('perfiles')
        .select('*')
        .order('id')
      if (!error) setPerfiles(data || [])
    }
    cargarPerfiles()
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const nombre = formData.get('nombre') as string
    const rfc = formData.get('rfc') as string
    const direccion = formData.get('direccion') as string
    const telefono = formData.get('telefono') as string
    const idperfil = parseInt(formData.get('idperfil') as string)

    // 1. Crear usuario en auth.users
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name: nombre } }
    })

    if (authError) {
      setError('Error al crear usuario: ' + authError.message)
      setLoading(false)
      return
    }

    // 2. Crear registro en clientes
    const { error: clienteError } = await supabase
      .from('clientes')
      .insert({
        nombre,
        email,
        rfc,
        direccion,
        telefono,
        idperfil
      })

    if (clienteError) {
      setError('Error al guardar datos: ' + clienteError.message)
      setLoading(false)
      return
    }

    alert('✅ Usuario creado exitosamente')
    router.push('/admin/usuarios')
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">➕ Crear Nuevo Usuario</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow space-y-4">
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre completo</label>
            <input type="text" name="nombre" required className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" name="email" required className="w-full border rounded-lg px-3 py-2" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Contraseña</label>
            <input type="password" name="password" required className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">RFC</label>
            <input type="text" name="rfc" className="w-full border rounded-lg px-3 py-2" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Dirección</label>
          <textarea name="direccion" rows={2} className="w-full border rounded-lg px-3 py-2"></textarea>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Teléfono</label>
            <input type="text" name="telefono" className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Perfil (Rol)</label>
            <select name="idperfil" className="w-full border rounded-lg px-3 py-2">
              {perfiles.map((perfil) => (
                <option key={perfil.id} value={perfil.id}>{perfil.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" disabled={loading} className="bg-rose-500 text-white px-6 py-2 rounded-full">
            {loading ? 'Guardando...' : 'Guardar Usuario'}
          </button>
          <a href="/admin/usuarios" className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full">Cancelar</a>
        </div>
      </form>
    </div>
  )
}