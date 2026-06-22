// app/admin/productos/crear/page.tsx
'use client'

import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function CrearProductoPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [imagenUrl, setImagenUrl] = useState('')
  const [subiendoImagen, setSubiendoImagen] = useState(false)

  const handleImagenUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setSubiendoImagen(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `productos/${fileName}`

    // ✅ USAR 'productos' (español)
    const { error: uploadError } = await supabase.storage
      .from('productos')
      .upload(filePath, file)

    if (uploadError) {
      alert('Error al subir la imagen: ' + uploadError.message)
      setSubiendoImagen(false)
      return
    }

    // ✅ USAR 'productos' (español)
    const { data: { publicUrl } } = supabase.storage
      .from('productos')
      .getPublicUrl(filePath)

    setImagenUrl(publicUrl)
    setSubiendoImagen(false)
    alert('Imagen subida correctamente')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const productoData = {
      nombre: formData.get('nombre'),
      categoria: formData.get('categoria'),
      descripcion: formData.get('descripcion') || null,
      precio: parseFloat(formData.get('precio') as string),
      stock: parseInt(formData.get('stock') as string),
      en_promocion: formData.get('en_promocion') === 'on',
      descuento: parseInt(formData.get('descuento') as string) || 0,
      imagen: imagenUrl || null,
    }

    const { error } = await supabase
      .from('productos')
      .insert([productoData])

    setLoading(false)

    if (error) {
      alert('Error al crear producto: ' + error.message)
    } else {
      alert('✅ Producto creado exitosamente')
      router.push('/admin/productos')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">➕ Agregar Nuevo Producto</h1>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre *</label>
          <input
            type="text"
            name="nombre"
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Categoría *</label>
          <select
            name="categoria"
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="niño">🧸 Niño</option>
            <option value="niña">🎀 Niña</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <textarea
            name="descripcion"
            rows={3}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Precio *</label>
            <input
              type="number"
              step="0.01"
              name="precio"
              required
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock *</label>
            <input
              type="number"
              name="stock"
              required
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="en_promocion" className="w-4 h-4" />
            <span className="text-sm font-medium">En promoción</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Descuento (%)</label>
          <input
            type="number"
            name="descuento"
            defaultValue={0}
            min={0}
            max={99}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Imagen del producto</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImagenUpload}
            className="w-full border rounded-lg px-3 py-2"
          />
          {subiendoImagen && <p className="text-blue-500 text-sm mt-1">Subiendo imagen...</p>}
          {imagenUrl && (
            <div className="mt-2">
              <img src={imagenUrl} alt="Vista previa" className="w-32 h-32 object-cover rounded" />
              <p className="text-green-500 text-sm mt-1">✅ Imagen lista</p>
            </div>
          )}
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-rose-500 text-white px-6 py-2 rounded-full hover:bg-rose-600 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Guardar Producto'}
          </button>
          <a
            href="/admin/productos"
            className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full hover:bg-gray-400 text-center"
          >
            Cancelar
          </a>
        </div>
      </form>
    </div>
  )
}