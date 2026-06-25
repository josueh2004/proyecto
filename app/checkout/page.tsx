// 📁 app/checkout/page.tsx
'use client'

import { useCartStore } from '@/store/cartStore'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getTotal } = useCartStore()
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

  // --- NUEVOS ESTADOS DE FORMA DE PAGO ---
  const [metodoPago, setMetodoPago] = useState<string>('')
  const [tarjetaData, setTarjetaData] = useState({
    numero: '',
    vencimiento: '',
    cvv: '',
    titular: ''
  })
  
  // Referencia de transferencia bancaria dinámica
  const [referenciaTransferencia, setReferenciaTransferencia] = useState<string>('')
  // Código de barras / Referencia de OXXO Pay dinámica
  const [referenciaOxxo, setReferenciaOxxo] = useState<string>('')

  useEffect(() => {
    setIsClient(true)
    
    // Generar referencias ficticias dinámicas al cargar
    const timestamp = Date.now().toString().slice(-8)
    setReferenciaTransferencia(`JUG-${timestamp}`)
    
    const part1 = Math.floor(1000 + Math.random() * 9000)
    const part2 = Math.floor(1000 + Math.random() * 9000)
    const part3 = Math.floor(10 + Math.random() * 90)
    setReferenciaOxxo(`9876-${part1}-${part2}-${part3}`)
    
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

  const handleTarjetaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTarjetaData({
      ...tarjetaData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validar método de pago
    if (!metodoPago) {
      alert('Por favor, selecciona una forma de pago.')
      return
    }

    // Validar campos de tarjeta si corresponde
    if (metodoPago === '1') {
      if (tarjetaData.numero.replace(/\s/g, '').length < 16) {
        alert('Por favor, ingresa un número de tarjeta válido de 16 dígitos.')
        return
      }
      if (!tarjetaData.vencimiento.includes('/')) {
        alert('Por favor, ingresa una fecha de vencimiento válida (MM/AA).')
        return
      }
      if (tarjetaData.cvv.length < 3) {
        alert('Por favor, ingresa un código CVV válido.')
        return
      }
      if (!tarjetaData.titular.trim()) {
        alert('Por favor, ingresa el nombre del titular de la tarjeta.')
        return
      }
    }

    setLoading(true)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token
      
      if (!token) {
        throw new Error('Sesión expirada. Inicia sesión nuevamente.')
      }
      
      const total = getTotal()
      
      // Definir nombres legibles de forma de pago y sus detalles ficticios
      let metodoPagoName = 'Tarjeta de Crédito/Débito'
      let detallesPago = 'Aprobado de forma ficticia'

      if (metodoPago === '1') {
        const ultimosDigitos = tarjetaData.numero.replace(/\s/g, '').slice(-4)
        metodoPagoName = 'Tarjeta de Crédito/Débito'
        detallesPago = `Tarjeta terminada en **** ${ultimosDigitos}`
      } else if (metodoPago === '2') {
        metodoPagoName = 'Transferencia Bancaria Directa'
        detallesPago = `BBVA - CLABE: 0123...2345 - Ref: ${referenciaTransferencia}`
      } else if (metodoPago === '3') {
        metodoPagoName = 'Efectivo / OXXO'
        detallesPago = `OXXO Pay - Referencia: ${referenciaOxxo}`
      } else if (metodoPago === '4') {
        metodoPagoName = 'PayPal'
        detallesPago = `PayPal Sandbox - Transacción simulada`
      }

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
          total: total,
          // --- NUEVOS CAMPOS ENVIADOS A LA API ---
          metodoPago: metodoPagoName,
          detallesPago: detallesPago
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar la compra')
      }

      // Guardar información del pago de forma local para la pantalla de confirmación
      localStorage.setItem(`payment_${data.factura_id}`, JSON.stringify({
        metodo: metodoPagoName,
        detalles: detallesPago,
        id: metodoPago,
        referenciaTransferencia,
        referenciaOxxo
      }))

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
    <div className="container mx-auto p-6 max-w-7xl py-12 animate-fade-in">
      
      {/* Barra de progreso de pasos */}
      <div className="max-w-3xl mx-auto mb-16">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-200 rounded -z-10" />

          {/* Paso 1: Carrito */}
          <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
            <div className="w-10 h-10 rounded-full bg-rose-500 text-white flex items-center justify-center font-extrabold shadow-md shadow-rose-100 ring-4 ring-white">
              ✓
            </div>
            <span className="text-sm font-bold text-rose-500">1. Carrito</span>
          </div>

          {/* Paso 2: Facturación (Activo) */}
          <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-extrabold shadow-md shadow-blue-100 ring-4 ring-white">
              2
            </div>
            <span className="text-sm font-bold text-blue-600">2. Facturación</span>
          </div>

          {/* Paso 3: Confirmación */}
          <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
            <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-200 text-slate-400 flex items-center justify-center font-extrabold ring-4 ring-white">
              3
            </div>
            <span className="text-sm font-semibold text-slate-400">3. Confirmación</span>
          </div>
        </div>
      </div>

      <h1 className="text-3xl font-black text-slate-800 mb-2">📋 Detalles de Facturación</h1>
      <p className="text-slate-500 mb-8 font-medium">Completa tus datos para procesar el pago y generar tu factura.</p>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Columna Izquierda: Datos del Cliente */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-slate-100 space-y-6">
          <h3 className="text-xl font-black text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-4">
            <span>👤</span> Datos del Cliente
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Nombre completo - SOLO LECTURA */}
            <div className="sm:col-span-2">
              <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Nombre completo / Razón Social *</label>
              <input
                type="text"
                name="nombre"
                value={clienteData.nombre}
                disabled
                className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-500 font-semibold cursor-not-allowed"
              />
              <p className="text-xxs text-slate-400 mt-1.5 font-medium">Este dato proviene de tu cuenta registrada</p>
            </div>

            {/* Email - SOLO LECTURA */}
            <div className="sm:col-span-2">
              <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Correo electrónico</label>
              <input
                type="email"
                name="email"
                value={clienteData.email}
                disabled
                className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-500 font-semibold cursor-not-allowed"
              />
            </div>

            {/* RFC - EDITABLE */}
            <div>
              <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">RFC *</label>
              <input
                type="text"
                name="rfc"
                value={formData.rfc}
                onChange={handleChange}
                maxLength={13}
                required
                placeholder="Ej. XAXX010101000"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-500 font-semibold text-slate-700 placeholder:text-slate-300"
              />
              <p className="text-xxs text-slate-400 mt-1 font-medium">12 o 13 caracteres sin espacios ni guiones</p>
            </div>

            {/* Teléfono - EDITABLE */}
            <div>
              <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Teléfono de Contacto *</label>
              <input
                type="tel"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                required
                placeholder="Ej. 5512345678"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-500 font-semibold text-slate-700 placeholder:text-slate-300"
              />
            </div>

            {/* Dirección - EDITABLE */}
            <div className="sm:col-span-2">
              <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Dirección Fiscal Completa *</label>
              <textarea
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                rows={3}
                required
                placeholder="Calle, Número, Colonia, C.P., Municipio, Estado"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-500 font-semibold text-slate-700 placeholder:text-slate-300"
              />
            </div>

            {/* Selección de Forma de Pago */}
            <div className="sm:col-span-2 pt-4 border-t border-slate-100">
              <label className="block text-slate-800 text-sm font-black mb-3">💳 Selecciona tu Forma de Pago *</label>
              <select
                value={metodoPago}
                onChange={(e) => setMetodoPago(e.target.value)}
                required
                className="w-full border-2 border-rose-100 rounded-xl px-4 py-3 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 font-bold text-slate-700 cursor-pointer bg-white"
              >
                <option value="" disabled>Elige un método de pago...</option>
                <option value="1">Tarjeta de Crédito / Débito</option>
                <option value="2">Transferencia Bancaria Directa</option>
                <option value="3">Efectivo / OXXO Pay</option>
                <option value="4">PayPal</option>
              </select>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Resumen e Instrucciones Dinámicas */}
        <div className="space-y-6">
          
          {/* Resumen del pedido */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              <span>📦</span> Resumen de Pedido
            </h3>
            
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-600 truncate max-w-[180px]">
                    {item.nombre} <strong className="text-rose-500">x{item.cantidad}</strong>
                  </span>
                  <span className="text-slate-800">${(item.precio * item.cantidad).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            <div className="border-t border-slate-100 pt-3 flex justify-between items-baseline">
              <span className="text-slate-800 font-extrabold text-sm">Total a pagar:</span>
              <span className="text-2xl font-black text-emerald-600">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* --- INSTRUCCIONES DINÁMICAS DE PAGO (COMO EN LA VIDA REAL) --- */}
          {metodoPago && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border-2 border-dashed border-rose-200 space-y-4 animate-fade-in">
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                <span>🔐</span> Instrucciones de Pago
              </h3>

              {/* Tarjeta de Crédito/Débito Formulario Realista */}
              {metodoPago === '1' && (
                <div className="space-y-3">
                  <p className="text-xxs text-slate-400 font-medium">Simulación de pasarela segura. Ingresa datos ficticios para completar la prueba:</p>
                  
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">Número de Tarjeta</label>
                      <input
                        type="text"
                        name="numero"
                        value={tarjetaData.numero}
                        onChange={handleTarjetaChange}
                        placeholder="4152 0000 0000 0000"
                        maxLength={19}
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">Vencimiento</label>
                        <input
                          type="text"
                          name="vencimiento"
                          value={tarjetaData.vencimiento}
                          onChange={handleTarjetaChange}
                          placeholder="MM/AA"
                          maxLength={5}
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500 text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">CVV</label>
                        <input
                          type="password"
                          name="cvv"
                          value={tarjetaData.cvv}
                          onChange={handleTarjetaChange}
                          placeholder="123"
                          maxLength={3}
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500 text-center"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">Titular de la Tarjeta</label>
                      <input
                        type="text"
                        name="titular"
                        value={tarjetaData.titular}
                        onChange={handleTarjetaChange}
                        placeholder="Ej. Juan Pérez"
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Transferencia Bancaria Directa SPEI */}
              {metodoPago === '2' && (
                <div className="space-y-3">
                  <p className="text-xxs text-slate-400 font-medium">Transfiere desde tu portal bancario usando la siguiente información de SPEI:</p>
                  
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xxs font-bold text-slate-500">
                    <div className="flex justify-between">
                      <span>Banco:</span>
                      <span className="text-slate-800 font-extrabold">BBVA Bancomer</span>
                    </div>
                    <div className="flex justify-between">
                      <span>CLABE:</span>
                      <span className="text-slate-800 font-mono font-extrabold">0123 4567 8901 2345 67</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Beneficiario:</span>
                      <span className="text-slate-800 font-extrabold">Juguetería Feliz S.A. de C.V.</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200/60 pt-1.5 mt-1">
                      <span>Referencia:</span>
                      <span className="text-rose-500 font-extrabold font-mono">{referenciaTransferencia}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-sky-600 font-semibold leading-normal">💡 Una vez confirmada, se te enviará la factura automáticamente a tu correo.</p>
                </div>
              )}

              {/* Efectivo / OXXO Pay */}
              {metodoPago === '3' && (
                <div className="space-y-3">
                  <p className="text-xxs text-slate-400 font-medium">Paga en efectivo en cualquier sucursal OXXO del país:</p>
                  
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-2">
                    <div className="text-rose-600 font-black text-base tracking-tight">OXXO Pay</div>
                    <p className="text-[10px] text-slate-500 font-semibold leading-normal">Se generará una referencia de 14 dígitos en tu confirmación y correo.</p>
                    <span className="inline-block bg-amber-50 text-amber-800 text-[10px] font-bold px-3 py-1 rounded-full border border-amber-100">
                      Comisión de tienda: $15.00 MXN
                    </span>
                  </div>
                </div>
              )}

              {/* PayPal Sandbox */}
              {metodoPago === '4' && (
                <div className="space-y-3">
                  <p className="text-xxs text-slate-400 font-medium">Transacción de prueba mediante PayPal Sandbox:</p>
                  
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-2">
                    <div className="text-blue-600 font-black text-xs">🌐 PayPal Integrado (Pruebas)</div>
                    <p className="text-[10px] text-slate-500 font-semibold leading-normal">Al confirmar, el sistema simulará la autorización inmediata de forma segura.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Botones de Envío */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-rose-500 hover:bg-rose-600 text-white font-extrabold py-4 px-6 rounded-3xl shadow-lg shadow-rose-100 hover:shadow-xl hover:shadow-rose-200 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-center text-base"
            >
              <span>{loading ? '⏳' : '✅'}</span>
              {loading ? 'Procesando...' : 'Confirmar y Generar Factura'}
            </button>

            <Link
              href="/carrito"
              className="w-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 font-extrabold py-3 px-6 rounded-3xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-center text-sm bg-white"
            >
              ← Volver al carrito
            </Link>
          </div>

        </div>

      </form>
    </div>
  )
}