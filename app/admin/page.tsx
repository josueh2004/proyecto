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
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [descargando, setDescargando] = useState(false)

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

      // 4. Obtener distribución de estados de pedidos para el gráfico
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
        pedidosPorEstado: conteos
      })
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error)
    } finally {
      setLoading(false)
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

  // Cálculos para gráfico SVG
  const totalGraph = data.pedidosPorEstado.total || 1
  const pctPagados = Math.round((data.pedidosPorEstado.pagados / totalGraph) * 100)
  const pctPendientes = Math.round((data.pedidosPorEstado.pendientes / totalGraph) * 100)
  const pctOtros = Math.round((data.pedidosPorEstado.otros / totalGraph) * 100)

  // Gráfico de dona (parámetros de círculo SVG)
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const dashOffsetPagados = circumference - (pctPagados / 100) * circumference
  const dashOffsetPendientes = circumference - (pctPendientes / 100) * circumference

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

      {/* Visualización y Resumen con Gráfico SVG */}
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
                
                {/* Pagados (Green) */}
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

                {/* Pendientes (Yellow) */}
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

    </div>
  )
}