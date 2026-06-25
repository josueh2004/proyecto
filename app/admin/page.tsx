// 📁 app/admin/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

type DashboardData = {
  productos: number
  clientes: number
  facturas: number
  totalVentas: number
  pedidos: number
  usuarios: number
  ultimosPedidos: any[]
  ultimosClientes: any[]
  productosPocoStock: any[]
  pedidosPorEstado: {
    pagados: number
    pendientes: number
    otros: number
    total: number
  }
  ultimasFacturas: any[]
  detallesFactura: any[]
  historialFacturas: any[]
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [descargando, setDescargando] = useState(false)

  // Opciones activas para los nuevos gráficos
  const [historialOpcion, setHistorialOpcion] = useState<'dia' | 'semana' | 'mes'>('dia')
  const [topRango, setTopRango] = useState<'historico' | 'mes'>('historico')

  const cargarDatos = async () => {
    setLoading(true)
    try {
      // 1. Obtener conteos básicos
      const { count: productosCount } = await supabase
        .from('productos')
        .select('*', { count: 'exact', head: true })
      
      const { count: clientesCount } = await supabase
        .from('clientes')
        .select('*', { count: 'exact', head: true })
      
      const { count: facturasCount } = await supabase
        .from('facturas')
        .select('*', { count: 'exact', head: true })
      
      const { data: ventasData } = await supabase
        .from('facturas')
        .select('total')
      
      const { count: pedidosCount } = await supabase
        .from('pedidos')
        .select('*', { count: 'exact', head: true })
      
      const { count: usuariosCount } = await supabase
        .from('clientes')
        .select('*', { count: 'exact', head: true })

      const totalVentas = ventasData?.reduce((sum, f) => sum + (f.total || 0), 0) || 0

      // 2. Obtener últimas transacciones
      const { data: orders } = await supabase
        .from('pedidos')
        .select(`
          numero,
          total,
          estado,
          created_at,
          clientes (
            nombre
          )
        `)
        .order('created_at', { ascending: false })
        .limit(5)

      const { data: clients } = await supabase
        .from('clientes')
        .select('nombre, email, rfc, created_at')
        .order('created_at', { ascending: false })
        .limit(5)

      // 3. Obtener productos con poco stock (<= 5)
      const { data: lowStock } = await supabase
        .from('productos')
        .select('id, nombre, stock, precio, imagen, categoria')
        .lte('stock', 5)
        .order('stock', { ascending: true })

      // 4. Obtener distribución de estados de pedidos
      const { data: todosLosPedidos } = await supabase
        .from('pedidos')
        .select('estado')

      const conteos = {
        pagados: 0,
        pendientes: 0,
        otros: 0,
        total: todosLosPedidos?.length || 0
      }

      todosLosPedidos?.forEach((p) => {
        const est = p.estado?.toLowerCase() || ''
        if (est === 'pagado' || est === 'entregado') {
          conteos.pagados++
        } else if (est === 'pendiente') {
          conteos.pendientes++
        } else {
          conteos.otros++
        }
      })

      // 5. Obtener últimas 10 facturas para la auditoría de ventas
      const { data: recentInvoices } = await supabase
        .from('facturas')
        .select(`
          id,
          folio,
          total,
          created_at,
          clientes (
            nombre,
            rfc
          ),
          pedidos (
            id,
            estado
          )
        `)
        .order('created_at', { ascending: false })
        .limit(10)

      // 6. Obtener todos los detalles de facturas (para juguetes más vendidos)
      const { data: detailsData } = await supabase
        .from('detalles_factura')
        .select(`
          cantidad,
          precio,
          productos (
            nombre
          ),
          facturas (
            created_at
          )
        `)

      // 7. Obtener historial completo de facturas (para gráfico de historial)
      const { data: historyData } = await supabase
        .from('facturas')
        .select('total, created_at')
        .order('created_at', { ascending: true })

      setData({
        productos: productosCount || 0,
        clientes: clientesCount || 0,
        facturas: facturasCount || 0,
        totalVentas: totalVentas,
        pedidos: pedidosCount || 0,
        usuarios: usuariosCount || 0,
        ultimosPedidos: orders || [],
        ultimosClientes: clients || [],
        productosPocoStock: lowStock || [],
        pedidosPorEstado: conteos,
        ultimasFacturas: recentInvoices || [],
        detallesFactura: detailsData || [],
        historialFacturas: historyData || []
      })
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const cambiarEstadoPedido = async (pedidoId: number, nuevoEstado: string) => {
    if (!confirm(`¿Estás seguro de que deseas cambiar el estado del pedido a "${nuevoEstado}"?`)) return
    
    try {
      const { error } = await supabase
        .from('pedidos')
        .update({ estado: nuevoEstado })
        .eq('id', pedidoId)

      if (error) {
        alert('Error al actualizar el estado: ' + error.message)
      } else {
        alert(`✅ Estado del pedido actualizado a "${nuevoEstado}" con éxito.`)
        
        // Si el estado es "Pagado", enviar correo de notificación
        if (nuevoEstado === 'Pagado') {
          fetch('/api/send-payment-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pedidoId })
          }).catch(err => console.error('Error sending payment notification email:', err))
        }
        
        cargarDatos()
      }
    } catch (err: any) {
      console.error('Error al actualizar estado:', err)
      alert('Error al actualizar el estado')
    }
  }

  useEffect(() => {
    cargarDatos()
  }, [])

  const descargarPDF = () => {
    setDescargando(true)
    window.open('/api/reports', '_blank')
    setDescargando(false)
  }

  // --- MÉTODOS DE AGRUPACIÓN PARA LOS NUEVOS GRÁFICOS ---

  const obtenerDatosHistorial = () => {
    if (!data || !data.historialFacturas) return []
    const ventas = data.historialFacturas
    const ahora = new Date()
    const resultados: { etiqueta: string; total: number }[] = []

    if (historialOpcion === 'dia') {
      // Últimos 7 días
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(ahora.getDate() - i)
        const fechaStr = d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
        
        const totalDia = ventas
          .filter(v => {
            const f = new Date(v.created_at)
            return f.getDate() === d.getDate() && f.getMonth() === d.getMonth() && f.getFullYear() === d.getFullYear()
          })
          .reduce((sum, v) => sum + (v.total || 0), 0)

        resultados.push({ etiqueta: fechaStr, total: totalDia })
      }
    } else if (historialOpcion === 'semana') {
      // Últimas 6 semanas
      for (let i = 5; i >= 0; i--) {
        const dInicio = new Date()
        dInicio.setDate(ahora.getDate() - (i * 7) - 6)
        dInicio.setHours(0, 0, 0, 0)
        const dFin = new Date()
        dFin.setDate(ahora.getDate() - (i * 7))
        dFin.setHours(23, 59, 59, 999)

        const etiqueta = `Sem -${i}`
        
        const totalSemana = ventas
          .filter(v => {
            const f = new Date(v.created_at)
            return f >= dInicio && f <= dFin
          })
          .reduce((sum, v) => sum + (v.total || 0), 0)

        resultados.push({ etiqueta, total: totalSemana })
      }
    } else if (historialOpcion === 'mes') {
      // Últimos 6 meses
      for (let i = 5; i >= 0; i--) {
        const d = new Date()
        d.setMonth(ahora.getMonth() - i)
        const etiqueta = d.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' })

        const totalMes = ventas
          .filter(v => {
            const f = new Date(v.created_at)
            return f.getMonth() === d.getMonth() && f.getFullYear() === d.getFullYear()
          })
          .reduce((sum, v) => sum + (v.total || 0), 0)

        resultados.push({ etiqueta, total: totalMes })
      }
    }

    return resultados
  }

  const obtenerTopJuguetes = () => {
    if (!data || !data.detallesFactura) return []
    const detalles = data.detallesFactura
    const ahora = new Date()

    const filtrados = topRango === 'mes'
      ? detalles.filter(d => {
          if (!d.facturas || !d.facturas.created_at) return false
          const f = new Date(d.facturas.created_at)
          return f.getMonth() === ahora.getMonth() && f.getFullYear() === ahora.getFullYear()
        })
      : detalles

    const conteo: Record<string, { cantidad: number; total: number }> = {}
    filtrados.forEach(d => {
      const nombre = d.productos?.nombre || 'Juguete'
      const cant = d.cantidad || 0
      const sub = cant * (d.precio || 0)

      if (!conteo[nombre]) {
        conteo[nombre] = { cantidad: 0, total: 0 }
      }
      conteo[nombre].cantidad += cant
      conteo[nombre].total += sub
    })

    return Object.entries(conteo)
      .map(([nombre, info]) => ({ nombre, cantidad: info.cantidad, total: info.total }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 5)
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6 max-w-7xl">
        <h1 className="text-3xl font-black text-rose-500 mb-6 select-none">📊 Dashboard de Administración</h1>
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mb-4"></div>
          <p className="text-gray-500 font-medium animate-pulse">Cargando estadísticas en tiempo real...</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  // Gráfico de estados
  const totalGraph = data.pedidosPorEstado.total || 1
  const pctPagados = Math.round((data.pedidosPorEstado.pagados / totalGraph) * 100)
  const pctPendientes = Math.round((data.pedidosPorEstado.pendientes / totalGraph) * 100)
  const pctOtros = Math.round((data.pedidosPorEstado.otros / totalGraph) * 100)

  const radius = 50
  const circumference = 2 * Math.PI * radius
  const dashOffsetPagados = circumference - (pctPagados / 100) * circumference
  const dashOffsetPendientes = circumference - (pctPendientes / 100) * circumference

  // Cálculos para Historial de Ventas SVG
  const datosHistorial = obtenerDatosHistorial()
  const maxTotalVenta = Math.max(...datosHistorial.map(d => d.total), 100)
  
  const widthH = 500
  const heightH = 220
  const padL = 60
  const padR = 20
  const padT = 25
  const padB = 30
  const cWidth = widthH - padL - padR
  const cHeight = heightH - padT - padB

  // Generar puntos e instrucciones de ruta para Historial de Ventas
  const puntosH = datosHistorial.map((d, idx) => {
    const x = padL + (idx * (cWidth / Math.max(datosHistorial.length - 1, 1)))
    const y = padT + cHeight - (d.total / maxTotalVenta) * cHeight
    return { x, y, etiqueta: d.etiqueta, total: d.total }
  })

  const pathDH = puntosH.length > 0 
    ? puntosH.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    : ''

  const areaDH = puntosH.length > 0
    ? `${pathDH} L ${puntosH[puntosH.length - 1].x} ${padT + cHeight} L ${puntosH[0].x} ${padT + cHeight} Z`
    : ''

  // Cálculos para Juguetes más Vendidos SVG
  const datosTop = obtenerTopJuguetes()
  const totalTopQty = datosTop.reduce((sum, d) => sum + d.cantidad, 0) || 1
  const coloresTop = ['#f43f5e', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6']
  
  let accumulatedPercent = 0
  const rebanadasTop = datosTop.map((d, idx) => {
    const pct = (d.cantidad / totalTopQty) * 100
    const offset = 251.33 - (pct / 100) * 251.33
    const angle = (accumulatedPercent / 100) * 360 - 90
    accumulatedPercent += pct
    return {
      ...d,
      pct,
      offset,
      angle,
      color: coloresTop[idx % coloresTop.length]
    }
  })

  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-8 animate-fade-in">
      
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-transparent">
            📊 Dashboard de Administración
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Resumen global de ventas, pedidos y clientes en tiempo real.
          </p>
        </div>
        
        <button
          onClick={descargarPDF}
          disabled={descargando}
          className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-5 py-2.5 rounded-xl shadow-md shadow-rose-100 hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center gap-2"
        >
          <span>{descargando ? '⏳' : '📄'}</span>
          {descargando ? 'Abriendo...' : 'Descargar Reporte PDF'}
        </button>
      </div>

      {/* Grid de 6 Tarjetas Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Productos */}
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border-l-4 border-blue-500 p-6 hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Productos</h3>
              <p className="text-3xl font-black text-slate-800 mt-2">{data.productos}</p>
            </div>
            <div className="text-4xl bg-blue-50 p-3 rounded-2xl">🧸</div>
          </div>
        </div>

        {/* Clientes */}
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border-l-4 border-emerald-500 p-6 hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Clientes</h3>
              <p className="text-3xl font-black text-slate-800 mt-2">{data.clientes}</p>
            </div>
            <div className="text-4xl bg-emerald-50 p-3 rounded-2xl">📇</div>
          </div>
        </div>

        {/* Facturas */}
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border-l-4 border-purple-500 p-6 hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Facturas</h3>
              <p className="text-3xl font-black text-slate-800 mt-2">{data.facturas}</p>
            </div>
            <div className="text-4xl bg-purple-50 p-3 rounded-2xl">🧾</div>
          </div>
        </div>

        {/* Total Ventas */}
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border-l-4 border-green-600 p-6 hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Ventas</h3>
              <p className="text-3xl font-black text-green-600 mt-2">
                ${data.totalVentas.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-4xl bg-green-50 p-3 rounded-2xl">💰</div>
          </div>
        </div>

        {/* Pedidos */}
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border-l-4 border-orange-500 p-6 hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Pedidos Totales</h3>
              <p className="text-3xl font-black text-slate-800 mt-2">{data.pedidos}</p>
            </div>
            <div className="text-4xl bg-orange-50 p-3 rounded-2xl">📦</div>
          </div>
        </div>

        {/* Usuarios */}
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border-l-4 border-rose-500 p-6 hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Usuarios Activos</h3>
              <p className="text-3xl font-black text-slate-800 mt-2">{data.usuarios}</p>
            </div>
            <div className="text-4xl bg-rose-50 p-3 rounded-2xl">👤</div>
          </div>
        </div>
      </div>

      {/* Alertas de Inventario Bajo */}
      {data.productosPocoStock.length > 0 ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">⚠️</span>
            <div>
              <h2 className="text-lg font-bold text-amber-800">Alertas de Inventario Crítico</h2>
              <p className="text-xs text-amber-600 font-medium">Los siguientes productos tienen 5 o menos unidades en existencia. Repón stock lo antes posible.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {data.productosPocoStock.map((prod) => (
              <div key={prod.id} className="bg-white border border-amber-100 rounded-xl p-4 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-3">
                  <span className="text-xl bg-amber-50 p-2 rounded-lg block">🧸</span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{prod.nombre}</h4>
                    <p className="text-xs text-rose-600 font-extrabold mt-0.5">Stock: {prod.stock} {prod.stock === 1 ? 'unidad' : 'unidades'}</p>
                  </div>
                </div>
                <a 
                  href={`/admin/productos/editar/${prod.id}`}
                  className="bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold px-3 py-1.5 rounded-lg text-xs transition duration-150"
                >
                  Editar
                </a>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 shadow-sm flex items-center gap-3">
          <span className="text-xl bg-emerald-100 p-2 rounded-full block">✅</span>
          <div>
            <h2 className="text-sm font-bold text-emerald-800">Inventario Saludable</h2>
            <p className="text-xs text-emerald-600 font-medium">Todos los juguetes en el catálogo tienen suficiente stock (más de 5 unidades).</p>
          </div>
        </div>
      )}

      {/* Visualización y Resumen con Gráfico SVG de Envíos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico SVG de Estados */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">📦 Estado de los Pedidos</h2>
            <p className="text-xs text-slate-400 mt-1">Desglose porcentual y total de estados de envío.</p>
          </div>
          
          <div className="flex justify-center items-center py-6">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                {/* Fondo */}
                <circle cx="60" cy="60" r={radius} fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                {/* Pagados */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffsetPagados}
                  strokeLinecap="round"
                />
                {/* Pendientes */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="transparent"
                  stroke="#f59e0b"
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffsetPendientes}
                  strokeLinecap="round"
                  className="origin-center"
                  style={{ transform: `rotate(${pctPagados * 3.6}deg)` }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-slate-800">{data.pedidosPorEstado.total}</span>
                <span className="text-xxs text-slate-400 font-bold uppercase">Pedidos</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 mt-4">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 block"></span>
                <span className="text-slate-600 font-medium">Pagados / Entregados</span>
              </div>
              <span className="font-bold text-slate-800">{data.pedidosPorEstado.pagados} ({pctPagados}%)</span>
            </div>
            
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-amber-500 block"></span>
                <span className="text-slate-600 font-medium">Pendientes</span>
              </div>
              <span className="font-bold text-slate-800">{data.pedidosPorEstado.pendientes} ({pctPendientes}%)</span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-slate-300 block"></span>
                <span className="text-slate-600 font-medium">Otros estados</span>
              </div>
              <span className="font-bold text-slate-800">{data.pedidosPorEstado.otros} ({pctOtros}%)</span>
            </div>
          </div>
        </div>

        {/* Resumen del Negocio e Indicadores */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">📈 Rendimiento y Promedios</h2>
            <p className="text-xs text-slate-400 mt-1">Cálculos automáticos del estado actual del negocio.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Ticket Promedio</p>
              <p className="text-2xl font-black text-slate-800 mt-2">
                ${data.pedidos > 0 ? (data.totalVentas / data.pedidos).toFixed(2) : '0.00'}
              </p>
              <p className="text-xs text-slate-400 mt-1 font-medium">Ingresos totales divididos entre pedidos.</p>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Tasa de Efectividad</p>
              <p className="text-2xl font-black text-emerald-600 mt-2">
                {data.pedidos > 0 ? Math.round((data.pedidosPorEstado.pagados / data.pedidos) * 100) : '0'}%
              </p>
              <p className="text-xs text-slate-400 mt-1 font-medium">Porcentaje de pedidos ya pagados con éxito.</p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-slate-400">
            <div>
              <p>📍 Proveedor de datos: <span className="font-semibold text-slate-600">Supabase DB</span></p>
              <p className="mt-0.5">Última sincronización: <span className="font-semibold text-slate-600">Hace un momento</span></p>
            </div>
            <button 
              onClick={cargarDatos}
              className="text-rose-500 hover:text-rose-600 font-extrabold flex items-center gap-1 hover:underline transition"
            >
              🔄 Sincronizar Datos Ahora
            </button>
          </div>
        </div>
      </div>

      {/* ================= NEW ANALYTICS SECTION (CHARTS) ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* 📈 Chart 1: Historial de Ventas SVG */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">📈 Historial de Ventas</h2>
              <p className="text-xs text-slate-400 mt-0.5">Ventas acumuladas en el período seleccionado.</p>
            </div>
            
            {/* Toggles de Período */}
            <div className="inline-flex bg-slate-100 p-1 rounded-xl">
              {(['dia', 'semana', 'mes'] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => setHistorialOpcion(opt)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg capitalize transition-all cursor-pointer ${
                    historialOpcion === opt 
                      ? 'bg-white text-rose-500 shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {opt === 'dia' ? 'Día' : opt === 'semana' ? 'Semana' : 'Mes'}
                </button>
              ))}
            </div>
          </div>

          {/* Render del Gráfico SVG */}
          <div className="relative w-full flex justify-center items-center py-4 bg-slate-50/50 rounded-2xl border border-slate-100/50">
            {datosHistorial.length > 0 ? (
              <svg viewBox={`0 0 ${widthH} ${heightH}`} className="w-full h-auto">
                <defs>
                  <linearGradient id="sales-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Líneas de Guía Horizontales */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                  const y = padT + cHeight - ratio * cHeight
                  return (
                    <g key={i} className="opacity-40">
                      <line 
                        x1={padL} 
                        y1={y} 
                        x2={widthH - padR} 
                        y2={y} 
                        stroke="#cbd5e1" 
                        strokeWidth="1" 
                        strokeDasharray="4 4" 
                      />
                      <text 
                        x={padL - 10} 
                        y={y + 4} 
                        textAnchor="end" 
                        className="text-[10px] fill-slate-400 font-bold font-mono"
                      >
                        ${Math.round(ratio * maxTotalVenta)}
                      </text>
                    </g>
                  )
                })}

                {/* Área bajo la curva */}
                {areaDH && (
                  <path d={areaDH} fill="url(#sales-gradient)" />
                )}

                {/* Línea principal */}
                {pathDH && (
                  <path 
                    d={pathDH} 
                    fill="none" 
                    stroke="#f43f5e" 
                    strokeWidth="3" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                  />
                )}

                {/* Círculos y Textos */}
                {puntosH.map((p, i) => (
                  <g key={i} className="group cursor-pointer">
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r="5" 
                      fill="#f43f5e" 
                      stroke="white" 
                      strokeWidth="2" 
                      className="transition-all duration-150 group-hover:r-7"
                    />
                    {/* Texto con la cifra exacta encima */}
                    <text
                      x={p.x}
                      y={p.y - 10}
                      textAnchor="middle"
                      className="text-[9px] font-extrabold fill-slate-700 font-sans"
                    >
                      ${Math.round(p.total)}
                    </text>
                    {/* Etiqueta del Eje X */}
                    <text 
                      x={p.x} 
                      y={padT + cHeight + 18} 
                      textAnchor="middle" 
                      className="text-[10px] fill-slate-500 font-bold font-sans"
                    >
                      {p.etiqueta}
                    </text>
                  </g>
                ))}
              </svg>
            ) : (
              <p className="text-slate-400 text-sm py-20">No hay ventas registradas en este período.</p>
            )}
          </div>
        </div>

        {/* 🍩 Chart 2: Juguetes más Vendidos (Pie/Donut SVG) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">🧸 Top 5 Juguetes más Vendidos</h2>
              <p className="text-xs text-slate-400 mt-0.5">Los 5 juguetes con mayor volumen de venta.</p>
            </div>
            
            {/* Toggles de Rango */}
            <div className="inline-flex bg-slate-100 p-1 rounded-xl">
              {(['historico', 'mes'] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => setTopRango(opt)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg capitalize transition-all cursor-pointer ${
                    topRango === opt 
                      ? 'bg-white text-rose-500 shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {opt === 'historico' ? 'Histórico' : 'Mes en Curso'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4 bg-slate-50/50 rounded-2xl border border-slate-100/50">
            {datosTop.length > 0 ? (
              <>
                {/* SVG del Donut */}
                <div className="relative w-36 h-36 flex-shrink-0">
                  <svg className="w-full h-full" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="10" />
                    {rebanadasTop.map((slice, idx) => (
                      <circle
                        key={idx}
                        cx="60"
                        cy="60"
                        r="40"
                        fill="transparent"
                        stroke={slice.color}
                        strokeWidth="10"
                        strokeDasharray="251.33"
                        strokeDashoffset={slice.offset}
                        transform={`rotate(${slice.angle} 60 60)`}
                        strokeLinecap="round"
                        className="transition-all duration-300 hover:opacity-90"
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black text-slate-800">{totalTopQty}</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Juguetes</span>
                  </div>
                </div>

                {/* Leyenda y Detalles */}
                <div className="flex-1 space-y-2.5 w-full sm:w-auto px-4 sm:px-0">
                  {rebanadasTop.map((slice, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-2 max-w-[180px] sm:max-w-xs">
                        <span 
                          className="w-3 h-3 rounded-full block flex-shrink-0" 
                          style={{ backgroundColor: slice.color }}
                        />
                        <span className="text-slate-600 truncate" title={slice.nombre}>
                          {slice.nombre}
                        </span>
                      </div>
                      <span className="text-slate-800 font-extrabold flex-shrink-0">
                        {slice.cantidad} uds ({Math.round(slice.pct)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-slate-400 text-sm py-16 w-full text-center">No hay registros de ventas en este rango.</p>
            )}
          </div>
        </div>

      </div>

      {/* Tablas Interactivas de Última Actividad */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Últimos 5 Pedidos */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">📦 Últimos 5 Pedidos</h2>
              <p className="text-xs text-slate-400 mt-1">Transacciones más recientes registradas.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-extrabold text-slate-400 uppercase">
                  <th className="py-3">Número</th>
                  <th className="py-3">Cliente</th>
                  <th className="py-3 text-right">Total</th>
                  <th className="py-3 text-center">Estado</th>
                  <th className="py-3 text-right">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {data.ultimosPedidos.length > 0 ? (
                  data.ultimosPedidos.map((p, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition duration-150">
                      <td className="py-3.5 font-bold text-slate-800">{p.numero}</td>
                      <td className="py-3.5 text-slate-600">{p.clientes?.nombre || 'Público General'}</td>
                      <td className="py-3.5 text-right font-extrabold text-slate-800">${parseFloat(p.total || 0).toFixed(2)}</td>
                      <td className="py-3.5 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold inline-block ${
                          p.estado?.toLowerCase() === 'pagado' || p.estado?.toLowerCase() === 'entregado'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {p.estado || 'Pendiente'}
                        </span>
                      </td>
                      <td className="py-3.5 text-right text-slate-400 text-xs">
                        {p.created_at ? new Date(p.created_at).toLocaleDateString('es-MX') : 'N/A'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400 font-medium">
                      No hay pedidos recientes.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Últimos 5 Clientes */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">👥 Últimos 5 Clientes</h2>
              <p className="text-xs text-slate-400 mt-1">Nuevos registros en el sistema.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-extrabold text-slate-400 uppercase">
                  <th className="py-3">Nombre</th>
                  <th className="py-3">Email</th>
                  <th className="py-3">RFC</th>
                  <th className="py-3 text-right">Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {data.ultimosClientes.length > 0 ? (
                  data.ultimosClientes.map((c, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition duration-150">
                      <td className="py-3.5 font-bold text-slate-800">{c.nombre}</td>
                      <td className="py-3.5 text-slate-600 truncate max-w-[150px]">{c.email}</td>
                      <td className="py-3.5 font-mono text-slate-500 text-xs">{c.rfc || 'N/A'}</td>
                      <td className="py-3.5 text-right text-slate-400 text-xs">
                        {c.created_at ? new Date(c.created_at).toLocaleDateString('es-MX') : 'N/A'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-slate-400 font-medium">
                      No hay clientes recientes.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 🧾 Últimas Facturas (Auditoría de Ventas) */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <span>🧾</span> Últimas Facturas (Auditoría de Ventas)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Módulo de auditoría para aprobación, cancelación y reapertura de pagos de facturas.
            </p>
          </div>
          <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold uppercase">
            Rol: Auditor
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-extrabold text-slate-400 uppercase">
                <th className="py-3 px-4">Folio</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">RFC</th>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4 text-center">Estado Pago</th>
                <th className="py-3 px-4 text-right">Acciones de Auditoría</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {data.ultimasFacturas && data.ultimasFacturas.length > 0 ? (
                data.ultimasFacturas.map((fac, idx) => {
                  const pedido = fac.pedidos
                  const cliente = fac.clientes
                  const estado = pedido?.estado || 'Pendiente'
                  
                  let badgeClass = 'bg-slate-50 text-slate-700 border border-slate-100'
                  if (estado === 'Pagado') {
                    badgeClass = 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                  } else if (estado === 'Pendiente') {
                    badgeClass = 'bg-amber-50 text-amber-700 border border-amber-100'
                  } else if (estado === 'Cancelado') {
                    badgeClass = 'bg-rose-50 text-rose-700 border border-rose-100'
                  }

                  return (
                    <tr key={idx} className="hover:bg-slate-50/50 transition duration-150">
                      <td className="py-3.5 px-4 font-bold text-rose-500">{fac.folio}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {cliente?.nombre || 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-xs">
                        {cliente?.rfc || 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 text-xs">
                        {fac.created_at ? new Date(fac.created_at).toLocaleDateString('es-MX') : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-extrabold text-slate-800">
                        ${parseFloat(fac.total || 0).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold inline-block ${badgeClass}`}>
                          {estado}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex gap-2">
                          {estado === 'Pendiente' && pedido?.id && (
                            <button
                              onClick={() => cambiarEstadoPedido(pedido.id, 'Pagado')}
                              className="border border-emerald-500 text-emerald-600 hover:bg-emerald-50 font-bold px-3 py-1.5 rounded-full text-xs transition duration-150 cursor-pointer"
                            >
                              🟢 Aprobar Pago
                            </button>
                          )}
                          {estado === 'Pagado' && pedido?.id && (
                            <button
                              onClick={() => cambiarEstadoPedido(pedido.id, 'Cancelado')}
                              className="border border-rose-500 text-rose-600 hover:bg-rose-50 font-bold px-3 py-1.5 rounded-full text-xs transition duration-150 cursor-pointer"
                            >
                              🔴 Cancelar
                            </button>
                          )}
                          {estado === 'Cancelado' && pedido?.id && (
                            <button
                              onClick={() => cambiarEstadoPedido(pedido.id, 'Pendiente')}
                              className="border border-amber-500 text-amber-600 hover:bg-amber-50 font-bold px-3 py-1.5 rounded-full text-xs transition duration-150 cursor-pointer"
                            >
                              🟡 Reabrir
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 font-medium">
                    No hay facturas recientes en el sistema.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}