// app/checkout/page.tsx
'use client'

import { useCartStore } from '@/store/cartStore'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getTotal, clearCart } = useCartStore()
  const [loading, setLoading] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [clienteData, setClienteData] = useState({
    id: null,
    nombre: '',
    email: '',
    rfc: '',
    direccion: '',
    telefono: ''
  })
  const [formData, setFormData] = useState({
    rfc: '',
    direccion: '',
    telefono: ''
  })

  useEffect(() => {
    setIsClient(true)
    
    const verificarAcceso = async () => {
      // 1. Verificar sesión
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }
      
      // 2. Obtener datos del cliente logueado
      const { data: cliente, error } = await supabase
        .from('clientes')
        .select('id, nombre, email, rfc, direccion, telefono')
        .eq('email', session.user.email)
        .single()
      
      if (error) {
        console.error('Error al obtener cliente:', error)
        router.push('/')
        return
      }
      
      // 3. Verificar rol (solo clientes pueden comprar)
      const { data: perfil } = await supabase
        .from('clientes')
        .select('idperfil')
        .eq('id', cliente.id)
        .single()
      
      if (perfil?.idperfil !== 4) {
        alert('Solo los clientes pueden realizar compras.')
        router.push('/')
        return
      }
      
      // 4. Guardar datos del cliente
      setClienteData({
        id: cliente.id,
        nombre: cliente.nombre || '',
        email: cliente.email || '',
        rfc: cliente.rfc || '',
        direccion: cliente.direccion || '',
        telefono: cliente.telefono || ''
      })
      
      // 5. Inicializar formulario con datos existentes
      setFormData({
        rfc: cliente.rfc || '',
        direccion: cliente.direccion || '',
        telefono: cliente.telefono || ''
      })
      
      setIsAuthenticated(true)
    }
    
    verificarAcceso()
  }, [router])

  useEffect(() => {
    if (isClient && items.length === 0) {
      router.push('/carrito')
    }
  }, [isClient, items.length, router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token
      
      if (!token) {
        throw new Error('Sesión expirada. Inicia sesión nuevamente.')
      }
      
      const total = getTotal()
      
      // Enviar nombre desde clienteData (no editable)
      const datosEnvio = {
        nombre: clienteData.nombre,
        email: clienteData.email,
        rfc: formData.rfc,
        direccion: formData.direccion,
        telefono: formData.telefono
      }
      
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          datosCliente: datosEnvio,
          items: items.map(item => ({
            id: item.id,
            nombre: item.nombre,
            cantidad: item.cantidad,
            precio: item.precio
          })),
          total: total
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar la compra')
      }

      clearCart()
      router.push(`/facturas/${data.factura_id}`)
      
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (!isClient || items.length === 0 || !isAuthenticated) {
    return null
  }

  const total = getTotal()

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold text-rose-500 mb-6">Datos de Facturación</h1>
      <p className="text-gray-600 mb-6">Por favor, complete sus datos para finalizar la compra.</p>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Nombre completo - SOLO LECTURA */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Nombre completo</label>
            <input
              type="text"
              name="nombre"
              value={clienteData.nombre}
              disabled
              className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100 text-gray-600 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">Este dato proviene de tu registro</p>
          </div>

          {/* Email - SOLO LECTURA */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Correo electrónico</label>
            <input
              type="email"
              name="email"
              value={clienteData.email}
              disabled
              className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100 text-gray-600 cursor-not-allowed"
            />
          </div>

          {/* RFC - EDITABLE */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">RFC</label>
            <input
              type="text"
              name="rfc"
              value={formData.rfc}
              onChange={handleChange}
              maxLength={13}
              placeholder="Opcional - Máximo 13 caracteres"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Teléfono - EDITABLE */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Teléfono</label>
            <input
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="Opcional"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Dirección - EDITABLE (ocupa toda la fila) */}
          <div className="md:col-span-2">
            <label className="block text-gray-700 font-medium mb-2">Dirección</label>
            <textarea
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              rows={2}
              placeholder="Tu dirección de envío"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        {/* Resumen del pedido */}
        <div className="mt-8 border-t pt-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Resumen del pedido:</h2>
          
          <div className="space-y-2 mb-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-gray-600">
                <span>{item.nombre} x{item.cantidad}</span>
                <span>${(item.precio * item.cantidad).toFixed(2)}</span>
              </div>
            ))}
          </div>
          
          <div className="border-t pt-4">
            <div className="flex justify-between text-xl font-bold">
              <span>Total:</span>
              <span className="text-rose-500">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex gap-4">
          <Link
            href="/carrito"
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-center"
          >
            ← Volver al carrito
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-rose-500 text-white py-2 rounded-lg hover:bg-rose-600 transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Procesando...' : 'Confirmar compra'}
          </button>
        </div>
      </form>
    </div>
  )
}