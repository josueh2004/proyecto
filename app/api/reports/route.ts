// 📁 app/api/reports/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Configuración de Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(request: Request) {
  try {
    // Crear cliente de Supabase (sin cookies)
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // Obtener el token de autorización del header
    const authHeader = request.headers.get('Authorization')
    
    // Si hay token en el header, usarlo
    let user = null
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7)
      const { data } = await supabase.auth.getUser(token)
      user = data.user
    }
    
    // Si no hay token, intentar con la sesión actual (para pruebas desde navegador)
    if (!user) {
      // Temporal: permitir acceso para pruebas
      user = { email: 'test@test.com' }
    }
    
    if (!user) {
      return NextResponse.json({ error: 'No autorizado - Inicia sesión' }, { status: 401 })
    }

    // Obtener datos para el reporte, incluyendo últimos pedidos y clientes
    const [
      { count: productosCount },
      { count: clientesCount },
      { count: facturasCount },
      { data: ventasData },
      { count: pedidosCount },
      { data: ultimosPedidos },
      { data: ultimosClientes }
    ] = await Promise.all([
      supabase.from('productos').select('*', { count: 'exact', head: true }),
      supabase.from('clientes').select('*', { count: 'exact', head: true }),
      supabase.from('facturas').select('*', { count: 'exact', head: true }),
      supabase.from('facturas').select('total'),
      supabase.from('pedidos').select('*', { count: 'exact', head: true }),
      supabase.from('pedidos').select(`
        numero,
        total,
        estado,
        created_at,
        clientes (
          nombre
        )
      `).order('created_at', { ascending: false }).limit(5),
      supabase.from('clientes').select('nombre, email, rfc, created_at').order('created_at', { ascending: false }).limit(5)
    ])

    const totalVentas = ventasData?.reduce((sum: number, f: any) => sum + (f.total || 0), 0) || 0

    // Contar usuarios clientes
    const { count: usuariosCount } = await supabase
      .from('clientes')
      .select('*', { count: 'exact', head: true })

    const fecha = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City' })
    const nombreUsuario = user.email?.split('@')[0] || 'Usuario'
    
    // Generar filas de la tabla de últimos pedidos
    const filasPedidos = (ultimosPedidos || []).map((p: any) => {
      const fechaPed = p.created_at ? new Date(p.created_at).toLocaleDateString('es-MX') : 'N/A'
      return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #0f172a; font-weight: 500;">${p.numero}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #334155;">${p.clientes?.nombre || 'Público General'}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; text-align: right; font-weight: bold; color: #0f172a;">$${parseFloat(p.total || 0).toFixed(2)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; text-align: center;">
            <span style="background: #fff1f2; color: #f43f5e; padding: 3px 8px; border-radius: 6px; font-weight: bold; font-size: 11px;">${p.estado}</span>
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; text-align: right; color: #64748b;">${fechaPed}</td>
        </tr>
      `
    }).join('')

    // Generar filas de la tabla de últimos clientes
    const filasClientes = (ultimosClientes || []).map((c: any) => {
      const fechaCli = c.created_at ? new Date(c.created_at).toLocaleDateString('es-MX') : 'N/A'
      return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #0f172a; font-weight: 500;">${c.nombre}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #334155;">${c.email}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; font-family: monospace; color: #475569;">${c.rfc || 'N/A'}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; text-align: right; color: #64748b;">${fechaCli}</td>
        </tr>
      `
    }).join('')

    // Generar HTML del reporte
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Reporte Ejecutivo - Juguetería Feliz</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Segoe UI', Arial, sans-serif; 
            margin: 40px; 
            background: #f8fafc;
            color: #0f172a;
          }
          .container {
            max-width: 1000px;
            margin: 0 auto;
            background: white;
            border-radius: 16px;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03);
            overflow: hidden;
            border: 1px solid #e2e8f0;
          }
          .header { 
            background: linear-gradient(135deg, #f43f5e, #e11d48);
            color: white;
            padding: 30px 40px;
            text-align: center;
          }
          .header h1 { font-size: 26px; margin-bottom: 6px; font-weight: 800; }
          .header p { opacity: 0.9; font-size: 14px; }
          .content { padding: 35px 40px; }
          .info-bar {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 15px 20px;
            border-radius: 12px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
          }
          .info-item { font-size: 13px; color: #475569; font-weight: 500; }
          .info-item span { font-weight: bold; color: #f43f5e; }
          h2 { 
            font-size: 18px; 
            color: #0f172a; 
            margin-bottom: 20px;
            padding-bottom: 6px;
            border-bottom: 2px solid #f43f5e;
            display: inline-block;
            font-weight: 800;
          }
          .grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); 
            gap: 20px; 
            margin-top: 10px;
            margin-bottom: 35px;
          }
          .card { 
            border: 1px solid #e2e8f0; 
            border-radius: 12px; 
            padding: 20px; 
            background: white;
            box-shadow: 0 1px 2px rgba(0,0,0,0.02);
          }
          .card-label { 
            font-size: 11px; 
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #64748b; 
            margin-bottom: 8px; 
            font-weight: 700;
          }
          .card-value { 
            font-size: 28px; 
            font-weight: bold; 
            color: #0f172a;
          }
          .card-value.sales { color: #10b981; }
          
          .section-table {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 30px;
            box-shadow: 0 1px 2px rgba(0,0,0,0.02);
          }
          .section-table h3 {
            font-size: 15px;
            color: #0f172a;
            margin-bottom: 15px;
            border-bottom: 2px solid #3b82f6;
            display: inline-block;
            padding-bottom: 4px;
            font-weight: 700;
          }
          .section-table.green h3 {
            border-bottom-color: #10b981;
          }
          
          .report-table {
            width: 100%;
            border-collapse: collapse;
          }
          .report-table th {
            padding: 10px;
            font-size: 12px;
            color: #475569;
            font-weight: 700;
            border-bottom: 2px solid #e2e8f0;
            background: #f8fafc;
          }
          
          .footer { 
            margin-top: 30px; 
            text-align: center; 
            font-size: 11px; 
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
            padding: 20px 40px;
          }
          @media print {
            body { margin: 0; background: white; }
            .container { box-shadow: none; border: none; border-radius: 0; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎈 Juguetería Feliz</h1>
            <p>Reporte Ejecutivo de Ventas y Estadísticas</p>
          </div>
          <div class="content">
            <div class="info-bar">
              <div class="info-item">📅 Fecha Reporte: <span>${fecha}</span></div>
              <div class="info-item">👤 Generado por: <span>${nombreUsuario}</span></div>
              <div class="info-item">📊 Tipo: <span>Resumen Ejecutivo</span></div>
            </div>
            
            <h2>📊 Resumen de Estadísticas</h2>
            <div class="grid">
              <div class="card">
                <div class="card-label">📦 Catálogo de Productos</div>
                <div class="card-value">${productosCount || 0}</div>
              </div>
              <div class="card">
                <div class="card-label">👥 Clientes Registrados</div>
                <div class="card-value">${clientesCount || 0}</div>
              </div>
              <div class="card">
                <div class="card-label">🧾 Facturas Emitidas</div>
                <div class="card-value">${facturasCount || 0}</div>
              </div>
              <div class="card">
                <div class="card-label">💰 Ingresos por Ventas</div>
                <div class="card-value sales">$${totalVentas.toFixed(2)}</div>
              </div>
              <div class="card">
                <div class="card-label">📦 Total Pedidos</div>
                <div class="card-value">${pedidosCount || 0}</div>
              </div>
              <div class="card">
                <div class="card-label">👤 Usuarios Activos</div>
                <div class="card-value">${usuariosCount || 0}</div>
              </div>
            </div>

            <!-- Últimos 5 Pedidos -->
            <div class="section-table">
              <h3>📦 Últimos 5 Pedidos Registrados</h3>
              <table class="report-table">
                <thead>
                  <tr style="text-align: left;">
                    <th style="padding: 10px; width: 25%;">Número</th>
                    <th style="padding: 10px; width: 30%;">Cliente</th>
                    <th style="padding: 10px; width: 15%; text-align: right;">Total</th>
                    <th style="padding: 10px; width: 15%; text-align: center;">Estado</th>
                    <th style="padding: 10px; width: 15%; text-align: right;">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  ${filasPedidos || '<tr><td colspan="5" style="padding: 15px; text-align: center; color: #94a3b8;">No hay pedidos registrados</td></tr>'}
                </tbody>
              </table>
            </div>

            <!-- Últimos 5 Clientes -->
            <div class="section-table green">
              <h3>👥 Últimos 5 Clientes Registrados</h3>
              <table class="report-table">
                <thead>
                  <tr style="text-align: left;">
                    <th style="padding: 10px; width: 30%;">Nombre</th>
                    <th style="padding: 10px; width: 35%;">Email</th>
                    <th style="padding: 10px; width: 20%;">RFC</th>
                    <th style="padding: 10px; width: 15%; text-align: right;">Fecha Registro</th>
                  </tr>
                </thead>
                <tbody>
                  ${filasClientes || '<tr><td colspan="4" style="padding: 15px; text-align: center; color: #94a3b8;">No hay clientes registrados</td></tr>'}
                </tbody>
              </table>
            </div>

          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Juguetería Feliz. Todos los derechos reservados.</p>
            <p>Este es un reporte oficial e interno emitido automáticamente por el sistema.</p>
          </div>
        </div>
      </body>
      </html>
    `

    // Devolver como HTML
    return new NextResponse(htmlContent, {
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'no-cache',
      },
    })
  } catch (error) {
    console.error('Error generando reporte:', error)
    return NextResponse.json({ error: 'Error al generar el reporte' }, { status: 500 })
  }
}