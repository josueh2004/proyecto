import { supabase } from '@/lib/supabaseClient'
import { notFound, redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

async function getPerfiles() {
  const { data } = await supabase.from('perfiles').select('*').order('id')
  return data || []
}

export default async function EditarUsuarioPage({ params }: PageProps) {
  const { id } = await params

  // Cargar usuario
  const { data: usuario, error } = await supabase
    .from('clientes')
    .select('*, perfiles(nombre)')
    .eq('id', id)
    .single()

  if (error || !usuario) {
    notFound()
  }

  const perfiles = await getPerfiles()

  async function actualizarUsuario(formData: FormData) {
    'use server'

    const updates = {
      nombre: formData.get('nombre'),
      rfc: formData.get('rfc'),
      direccion: formData.get('direccion'),
      telefono: formData.get('telefono'),
      idperfil: parseInt(formData.get('idperfil') as string),
    }

    const { error } = await supabase
      .from('clientes')
      .update(updates)
      .eq('id', id)

    if (!error) {
      redirect('/admin/usuarios')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">✏️ Editar Usuario</h1>

      <form action={actualizarUsuario} className="bg-white rounded-xl p-6 shadow space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre</label>
          <input type="text" name="nombre" defaultValue={usuario.nombre} required className="w-full border rounded-lg px-3 py-2" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input type="email" value={usuario.email} disabled className="w-full border rounded-lg px-3 py-2 bg-gray-100" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">RFC</label>
          <input type="text" name="rfc" defaultValue={usuario.rfc || ''} className="w-full border rounded-lg px-3 py-2" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Dirección</label>
          <textarea name="direccion" defaultValue={usuario.direccion || ''} rows={2} className="w-full border rounded-lg px-3 py-2" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Teléfono</label>
            <input type="text" name="telefono" defaultValue={usuario.telefono || ''} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Perfil</label>
            <select name="idperfil" defaultValue={usuario.idperfil || 4} className="w-full border rounded-lg px-3 py-2">
              {perfiles.map((perfil) => (
                <option key={perfil.id} value={perfil.id}>{perfil.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" className="bg-rose-500 text-white px-6 py-2 rounded-full">Actualizar Usuario</button>
          <a href="/admin/usuarios" className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full">Cancelar</a>
        </div>
      </form>
    </div>
  )
}