// 📁 app/facturas/[id]/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCartStore } from '@/store/cartStore'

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
  
  const { clearCart } = useCartStore()
  
  // Estado para recuperar detalles del pago desde localStorage
  const [paymentInfo, setPaymentInfo] = useState<{
    metodo: string
    detalles: string
    id?: string
    referenciaTransferencia?: string
    referenciaOxxo?: string
  } | null>(null)

  const [downloadTriggered, setDownloadTriggered] = useState(false)

  // 1. Cargar datos de la factura
  useEffect(() => {
    const cargarFactura = async () => {
      setLoading(true)
      setError('')
      
      try {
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
      
      // Recuperar método de pago de localStorage
      const stored = localStorage.getItem(`payment_${facturaId}`)
      if (stored) {
        try {
          setPaymentInfo(JSON.parse(stored))
        } catch (e) {
          console.error('Error parsing payment info:', e)
        }
      }
    }
  }, [facturaId])

  // 2. Disparar la descarga automática del PDF una sola vez al cargar la factura
  useEffect(() => {
    if (factura && !downloadTriggered) {
      setDownloadTriggered(true)
      
      // Limpiar el carrito de compras ya que el pedido y factura se cargaron
      clearCart()
      
      const metodo = paymentInfo?.metodo || 'Tarjeta de Crédito/Débito'
      const detalles = paymentInfo?.detalles || 'Aprobado de forma ficticia'
      
      const timer = setTimeout(() => {
        // Abrir la ventana de impresión/PDF
        window.open(
          `/api/facturas/${factura.id}/pdf?metodo=${encodeURIComponent(metodo)}&detalles=${encodeURIComponent(detalles)}`,
          '_blank'
        )
      }, 1500) // Delay sutil para una mejor experiencia de usuario

      return () => clearTimeout(timer)
    }
  }, [factura, downloadTriggered, paymentInfo, clearCart])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-bold text-sm">Procesando tu comprobante...</p>
        </div>
      </div>
    )
  }

  if (error || !factura) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-lg border border-slate-100 text-center space-y-6">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-3xl mx-auto">⚠️</div>
          <h1 className="text-xl font-black text-slate-800">Error al Cargar Factura</h1>
          <p className="text-slate-500 font-medium text-sm leading-relaxed">{error || 'La factura solicitada no existe o no tienes permisos para verla.'}</p>
          <Link href="/" className="inline-block w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold py-3.5 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-rose-100">
            Volver al inicio
          </Link>
        </div>
      </div>
    )
  }

  // Formatear la fecha como DD/MM/YYYY exacto como en el screenshot
  const dateObj = new Date(factura.created_at)
  const day = String(dateObj.getDate()).padStart(2, '0')
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  const year = dateObj.getFullYear()
  const fechaSimple = `${day}/${month}/${year}`

  const cliente = factura.clientes || {
    nombre: 'PÚBLICO EN GENERAL',
    rfc: 'XAXX010101000'
  }

  const paymentMethod = paymentInfo?.metodo || 'Tarjeta de Crédito/Débito'
  const paymentDetails = paymentInfo?.detalles || 'Aprobado de forma ficticia'

  return (
    <div className="min-h-[85vh] bg-slate-50/40 flex items-center justify-center p-4 sm:p-6 md:p-10 py-16 animate-fade-in">
      <div className="w-full max-w-xl bg-white rounded-3xl p-8 sm:p-12 shadow-xl shadow-slate-100/50 border border-slate-100/80 text-center flex flex-col items-center gap-6">
        
        {/* Círculo del Popper de Confeti */}
        <div className="w-24 h-24 rounded-full bg-[#e8f5e9] flex items-center justify-center shadow-inner relative animate-bounce">
          <span className="text-5xl">🎉</span>
        </div>

        {/* Título de Agradecimiento */}
        <div className="space-y-2.5">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-800 tracking-tight leading-tight">
            ¡Muchas gracias por tu compra!
          </h1>
          <p className="text-slate-500 font-semibold text-sm max-w-sm mx-auto leading-relaxed">
            Tu pedido ha sido registrado con éxito en nuestro sistema.
          </p>
        </div>

        {/* Tarjeta: Resumen de Facturación */}
        <div className="w-full bg-slate-50/50 rounded-2xl p-6 border border-slate-100 text-left space-y-4">
          <h3 className="text-base font-black text-slate-800 flex items-center gap-2 border-b border-slate-200/60 pb-3">
            📋 Resumen de Facturación
          </h3>
          
          <div className="space-y-3.5 text-xs font-bold text-slate-600">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Folio de Factura:</span>
              <span className="text-rose-500 font-extrabold">{factura.folio}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Fecha:</span>
              <span className="text-slate-700 font-bold">{fechaSimple}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Cliente:</span>
              <span className="text-slate-700 truncate max-w-[240px] text-right font-bold" title={cliente.nombre || 'Público en General'}>
                {(cliente.nombre || 'PÚBLICO EN GENERAL').toLowerCase()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Método de Pago:</span>
              <span className="text-slate-700 font-bold text-right">{paymentMethod}</span>
            </div>
            {paymentDetails && (
              <div className="flex justify-between items-center border-t border-slate-200/30 pt-2 text-[11px]">
                <span className="text-slate-400 font-medium">Detalles de Pago:</span>
                <span className="text-rose-500 font-mono font-extrabold text-right">{paymentDetails}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline border-t border-slate-200/80 pt-4 mt-1">
              <span className="text-slate-800 text-sm font-extrabold">Total Pagado:</span>
              <span className="text-2xl font-black text-emerald-600">${factura.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Banner de Descarga Iniciada */}
        <div className="w-full bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl p-4 font-semibold text-xs text-center flex items-center justify-center gap-1.5 shadow-sm">
          <span>✨</span> ¡Descarga iniciada! Si no comenzó, puedes usar el botón de arriba.
        </div>

        {/* Botones de Acción */}
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mt-2">
          <a
            href={`/api/facturas/${factura.id}/pdf?metodo=${encodeURIComponent(paymentMethod)}&detalles=${encodeURIComponent(paymentDetails)}`}
            target="_blank"
            className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-extrabold py-4 px-6 rounded-3xl shadow-lg shadow-rose-100 hover:shadow-xl hover:shadow-rose-200 transition-all duration-200 flex items-center justify-center gap-2 text-center text-sm cursor-pointer"
          >
            <span>📥</span> Descargar Factura (PDF)
          </a>
          <Link
            href="/"
            className="flex-1 border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 font-extrabold py-4 px-6 rounded-3xl transition-all duration-200 flex items-center justify-center gap-2 text-center text-sm bg-white"
          >
            Seguir Comprando
          </Link>
        </div>

      </div>
    </div>
  )
}