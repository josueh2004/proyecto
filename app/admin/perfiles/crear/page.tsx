'use client'

import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function CrearPerfilPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const nombre = formData.get('nombre') as string

    const { error: insertError } = await supabase
      .from('perfiles')
      .insert([{ nombre }])

    setLoading(false)

    if (insertError) {
      if (insertError.code === '23505') {
        setError('Ya existe un perfil con ese nombre')
      } else {
        setError('Error al crear: ' + insertError.message)
      }
    } else {
      alert('✅ Perfil creado exitosamente')
      router.push('/admin/perfiles')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">➕ Crear Nuevo Perfil</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow">
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Nombre del Perfil</label>
          <input
            type="text"
            name="nombre"
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          <p className="text-xs text-gray-500 mt-1">Ej: Vendedor, Supervisor, Cliente</p>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-rose-500 text-white px-6 py-2 rounded-full hover:bg-rose-600 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Guardar Perfil'}
          </button>
          <a
            href="/admin/perfiles"
            className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full hover:bg-gray-400 text-center"
          >
            Cancelar
          </a>
        </div>
      </form>
    </div>
  )
}