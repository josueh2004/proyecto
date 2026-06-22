//  app/api/facturas/export/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(request: Request) {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // Obtener todas las facturas
    const { data: facturas, error } = await supabase
      .from('facturas')
      .select('*')
      .order('id', { ascending: false })

    if (error) {
      console.error('Error al obtener facturas:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!facturas || facturas.length === 0) {
      const html = `<!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Listado de Facturas</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; text-align: center; }
          h1 { color: #f43f5e; }
        </style>
      </head>
      <body>
        <h1>🎈 Juguetería Feliz</h1>
        <p>No hay facturas registradas</p>
        <button onclick="window.close()">Cerrar</button>
      </body>
      </html>`
      return new NextResponse(html, { headers: { 'Content-Type': 'text/html' } })
    }

    // Obtener los datos de los clientes por separado usando cliente_id
    const facturasConClientes = await Promise.all(
      facturas.map(async (factura) => {
        let cliente = null
        if (factura.cliente_id) {
          const { data } = await supabase
            .from('clientes')
            .select('nombre, rfc, email, telefono, direccion')
            .eq('id', factura.cliente_id)
            .single()
          cliente = data
        }
        return { ...factura, clientes: cliente }
      })
    )

    const fechaGeneracion = new Date().toLocaleString('es-MX')
    
    const html = `<!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Listado de Facturas</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
          background: #f5f5f5;
          padding: 40px;
        }
        
        .container {
          max-width: 1200px;
          margin: 0 auto;
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        
        .print-btn {
          text-align: center;
          padding: 20px;
          background: white;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .print-btn button {
          background: #f43f5e;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: bold;
          transition: background 0.3s;
        }
        
        .print-btn button:hover {
          background: #e11d48;
        }
        
        .header {
          text-align: center;
          padding: 30px;
          background: linear-gradient(135deg, #f43f5e, #e11d48);
          color: white;
        }
        
        .header h1 {
          font-size: 28px;
          margin-bottom: 10px;
        }
        
        .header p {
          font-size: 14px;
          opacity: 0.9;
        }
        
        .info-bar {
          display: flex;
          justify-content: space-between;
          padding: 15px 30px;
          background: #f9fafb;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .info-bar span {
          font-size: 12px;
          color: #6b7280;
        }
        
        .info-bar strong {
          color: #1f2937;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
        }
        
        thead {
          background: #f3f4f6;
        }
        
        th {
          padding: 15px;
          text-align: left;
          font-weight: 600;
          font-size: 13px;
          color: #374151;
          border-bottom: 2px solid #e5e7eb;
        }
        
        td {
          padding: 12px 15px;
          font-size: 13px;
          color: #4b5563;
          border-bottom: 1px solid #e5e7eb;
        }
        
        tr:hover {
          background: #fef2f2;
        }
        
        .folio {
          font-weight: 600;
          color: #f43f5e;
        }
        
        .total {
          font-weight: 700;
          color: #f43f5e;
        }
        
        .footer {
          padding: 20px 30px;
          text-align: center;
          background: #f9fafb;
          border-top: 1px solid #e5e7eb;
          font-size: 11px;
          color: #9ca3af;
        }
        
        @media print {
          body {
            background: white;
            padding: 0;
          }
          .print-btn {
            display: none;
          }
          .container {
            box-shadow: none;
            border-radius: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="print-btn">
          <button onclick="window.print()">🖨️ Imprimir / Guardar como PDF</button>
        </div>
        
        <div class="header">
          <h1>🎈 Juguetería Feliz</h1>
          <p>Listado de Facturas</p>
        </div>
        
        <div class="info-bar">
          <span>📅 Fecha de generación: <strong>${fechaGeneracion}</strong></span>
          <span>📊 Total de facturas: <strong>${facturasConClientes.length}</strong></span>
        </div>
        
        <div style="overflow-x: auto;">
          <table>
            <thead>
              <tr>
                <th style="width: 15%">Folio</th>
                <th style="width: 30%">Cliente</th>
                <th style="width: 15%">RFC</th>
                <th style="width: 20%">Fecha</th>
                <th style="width: 20%">Total</th>
              </tr>
            </thead>
            <tbody>
              ${facturasConClientes.map(f => `
                <tr>
                  <td class="folio">${f.folio || 'N/A'}</td>
                  <td>${f.clientes?.nombre || 'N/A'}</td>
                  <td>${f.clientes?.rfc || 'N/A'}</td>
                  <td>${f.created_at ? new Date(f.created_at).toLocaleDateString() : 'N/A'}</td>
                  <td class="total">$${parseFloat(f.total || 0).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div class="footer">
          <p>© ${new Date().getFullYear()} Juguetería Feliz - Los mejores juguetes para tus pequeños</p>
        </div>
      </div>
    </body>
    </html>`

    return new NextResponse(html, { headers: { 'Content-Type': 'text/html' } })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}