import { supabase } from '@/lib/supabaseClient'
import { notFound, redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditarPerfilPage({ params }: PageProps) {
  const { id } = await params

  // Cargar el perfil
  const { data: perfil, error } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !perfil) {
    notFound()
  }

  async function actualizarPerfil(formData: FormData) {
    'use server'

    const nombre = formData.get('nombre') as string

    const { error } = await supabase
      .from('perfiles')
      .update({ nombre })
      .eq('id', id)

    if (!error) {
      redirect('/admin/perfiles')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">✏️ Editar Perfil</h1>

      <form action={actualizarPerfil} className="bg-white rounded-xl p-6 shadow">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Nombre del Perfil</label>
          <input
            type="text"
            name="nombre"
            defaultValue={perfil.nombre}
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            className="bg-rose-500 text-white px-6 py-2 rounded-full hover:bg-rose-600"
          >
            Actualizar Perfil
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