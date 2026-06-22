'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

// Schema con valores por defecto explícitos
const productoSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
  categoria: z.enum(['niño', 'niña']),
  descripcion: z.string().optional(),
  precio: z.number().min(0, 'El precio debe ser mayor a 0'),
  stock: z.number().int().min(0, 'El stock debe ser mayor o igual a 0'),
  en_promocion: z.boolean(),
  descuento: z.number().min(0).max(99),
})

// Inferir el tipo
type ProductoForm = z.infer<typeof productoSchema>

export default function CrearProductoPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [imagenUrl, setImagenUrl] = useState('')
  const [subiendoImagen, setSubiendoImagen] = useState(false)

  const { register, handleSubmit, formState: { errors }, watch } = useForm<ProductoForm>({
    resolver: zodResolver(productoSchema),
    defaultValues: {
      nombre: '',
      categoria: 'niño',
      descripcion: '',
      precio: 0,
      stock: 0,
      en_promocion: false,
      descuento: 0,
    }
  })

  const enPromocion = watch('en_promocion')

  const handleImagenUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setSubiendoImagen(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `productos/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('juguetes')
      .upload(filePath, file)

    if (uploadError) {
      alert('Error al subir la imagen: ' + uploadError.message)
      setSubiendoImagen(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('juguetes')
      .getPublicUrl(filePath)

    setImagenUrl(publicUrl)
    setSubiendoImagen(false)
    alert('Imagen subida correctamente')
  }

  const onSubmit = (data: ProductoForm) => {
    setLoading(true)
    
    const productoData = {
      nombre: data.nombre,
      categoria: data.categoria,
      descripcion: data.descripcion || null,
      precio: Number(data.precio),
      stock: Number(data.stock),
      en_promocion: Boolean(data.en_promocion),
      descuento: Number(data.descuento),
      imagen: imagenUrl || null,
    }

    supabase
      .from('productos')
      .insert([productoData])
      .then(({ error }) => {
        setLoading(false)
        if (error) {
          alert('Error al crear producto: ' + error.message)
        } else {
          alert('✅ Producto creado exitosamente')
          router.push('/admin/productos')
        }
      })
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">➕ Agregar Nuevo Producto</h1>
      
      <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl bg-white rounded-xl p-6 shadow">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Nombre *</label>
          <input
            type="text"
            {...register('nombre')}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          {errors.nombre && <p className="text-red-500 text-sm mt-1">{errors.nombre.message}</p>}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Categoría *</label>
          <select
            {...register('categoria')}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="niño">🧸 Niño</option>
            <option value="niña">🎀 Niña</option>
          </select>
          {errors.categoria && <p className="text-red-500 text-sm mt-1">{errors.categoria.message}</p>}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <textarea
            {...register('descripcion')}
            rows={3}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Precio *</label>
            <input
              type="number"
              step="0.01"
              {...register('precio', { valueAsNumber: true })}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            {errors.precio && <p className="text-red-500 text-sm mt-1">{errors.precio.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock *</label>
            <input
              type="number"
              {...register('stock', { valueAsNumber: true })}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            {errors.stock && <p className="text-red-500 text-sm mt-1">{errors.stock.message}</p>}
          </div>
        </div>

        <div className="mb-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              {...register('en_promocion')}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">En promoción</span>
          </label>
        </div>

        {enPromocion && (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Descuento (%)</label>
            <input
              type="number"
              {...register('descuento', { valueAsNumber: true })}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            {errors.descuento && <p className="text-red-500 text-sm mt-1">{errors.descuento.message}</p>}
          </div>
        )}

        <div className="mb-4">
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

        <div className="flex gap-4">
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