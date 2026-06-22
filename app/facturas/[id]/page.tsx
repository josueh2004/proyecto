// 📁 app/facturas/[id]/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import { useParams } from 'next/navigation'

type Factura = {
  id: number
  folio: string
  total: number
  created_at: string
  clientes: {
    nombre: string
    rfc: string
    direccion: string
    telefono: string
    email: string
  } | null
  pedidos: {
    numero: string
    estado: string
  } | null
  detalles_factura: DetalleFactura[]
}

type DetalleFactura = {
  id: number
  cantidad: number
  precio: number
  subtotal: number
  productos: {
    nombre: string
  } | null
}

export default function FacturaPage() {
  const params = useParams()
  const facturaId = params.id as string
  const [factura, setFactura] = useState<Factura | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const cargarFactura = async () => {
      setLoading(true)
      setError('')
      
      try {
        // Obtener factura con relaciones
        const { data, error: facturaError } = await supabase
          .from('facturas')
          .select(`
            id,
            folio,
            total,
            created_at,
            clientes (
              nombre,
              rfc,
              direccion,
              telefono,
              email
            ),
            pedidos (
              numero,
              estado
            ),
            detalles_factura (
              id,
              cantidad,
              precio,
              subtotal,
              productos (
                nombre
              )
            )
          `)
          .eq('id', facturaId)
          .single()
        
        if (facturaError) throw facturaError
        
        // Asignar los datos con el tipo correcto
        setFactura(data as unknown as Factura)
      } catch (err: any) {
        console.error('Error:', err)
        setError('No se pudo cargar la factura')
      } finally {
        setLoading(false)
      }
    }
    
    if (facturaId) {
      cargarFactura()
    }
  }, [facturaId])

  if (loading) {
    return (
      <div className="container mx-auto p-4 text-center">
        <p className="text-gray-500">Cargando factura...</p>
      </div>
    )
  }

  if (error || !factura) {
    return (
      <div className="container mx-auto p-4 text-center">
        <h1 className="text-2xl font-bold text-red-500 mb-4">Error</h1>
        <p className="text-gray-600">{error || 'Factura no encontrada'}</p>
        <Link href="/" className="mt-4 inline-block bg-rose-500 text-white px-4 py-2 rounded-lg">
          Volver al inicio
        </Link>
      </div>
    )
  }

  const fecha = new Date(factura.created_at).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  const handleImprimir = () => {
    window.print()
  }

  // Datos del cliente con valores por defecto
  const cliente = factura.clientes || {
    nombre: 'No especificado',
    rfc: 'No especificado',
    direccion: 'No especificada',
    telefono: 'No especificado',
    email: 'No especificado'
  }

  const pedido = factura.pedidos || {
    numero: 'No disponible',
    estado: 'Pendiente'
  }

  const detalles = factura.detalles_factura || []

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      {/* Botones de acción (solo se muestran en pantalla, no en impresión) */}
      <div className="flex justify-end gap-4 mb-4 print:hidden">
        <button
          onClick={handleImprimir}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 cursor-pointer"
        >
          🖨️ Imprimir / Guardar PDF
        </button>
        <Link
          href="/"
          className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
        >
          ← Volver al inicio
        </Link>
      </div>

      {/* Factura */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden print:shadow-none">
        {/* Encabezado */}
        <div className="bg-rose-500 text-white p-6 text-center">
          <h1 className="text-3xl font-bold">🎈 Juguetería Feliz</h1>
          <p className="text-rose-100">Factura de venta</p>
        </div>
        
        <div className="p-6">
          {/* Información de la factura */}
          <div className="flex justify-between items-start mb-6 pb-4 border-b">
            <div>
              <p className="text-gray-500 text-sm">Folio</p>
              <p className="text-xl font-bold text-rose-500">{factura.folio}</p>
            </div>
            <div className="text-right">
              <p className="text-gray-500 text-sm">Fecha de emisión</p>
              <p className="font-semibold">{fecha}</p>
            </div>
          </div>
          
          {/* Datos del cliente */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-gray-500 text-sm">Cliente</p>
              <p className="font-semibold">{cliente.nombre}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">RFC</p>
              <p className="font-semibold">{cliente.rfc}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-gray-500 text-sm">Dirección</p>
              <p className="font-semibold">{cliente.direccion}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Teléfono</p>
              <p className="font-semibold">{cliente.telefono}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Email</p>
              <p className="font-semibold">{cliente.email}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Pedido</p>
              <p className="font-semibold">{pedido.numero}</p>
            </div>
          </div>
          
          {/* Tabla de productos */}
          {detalles.length > 0 ? (
            <>
              <table className="w-full mb-6">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-left">Producto</th>
                    <th className="p-3 text-right">Cantidad</th>
                    <th className="p-3 text-right">Precio</th>
                    <th className="p-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {detalles.map((detalle) => (
                    <tr key={detalle.id} className="border-b">
                      <td className="p-3">{detalle.productos?.nombre || 'Producto'}</td>
                      <td className="p-3 text-right">{detalle.cantidad}</td>
                      <td className="p-3 text-right">${detalle.precio.toFixed(2)}</td>
                      <td className="p-3 text-right font-semibold">${detalle.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No hay productos en esta factura
            </div>
          )}
          
          {/* Total */}
          <div className="border-t pt-4">
            <div className="flex justify-end">
              <div className="w-64">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-rose-500 text-2xl">${factura.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500 mt-2">
                  <span>Estado del pedido:</span>
                  <span className={`font-semibold ${
                    pedido.estado === 'Pagado' ? 'text-green-600' : 'text-yellow-600'
                  }`}>
                    {pedido.estado}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Mensaje de agradecimiento */}
          <div className="mt-8 text-center text-gray-500 text-sm border-t pt-6">
            <p>¡Gracias por su compra!</p>
            <p>Este documento es un comprobante fiscal digital.</p>
          </div>
        </div>
      </div>
    </div>
  )
}