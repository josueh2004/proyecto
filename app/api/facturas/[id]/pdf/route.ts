// app/api/facturas/[id]/pdf/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // Fetch invoice with full relations (client & details & products)
    const { data: factura, error } = await supabase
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
      .eq('id', id)
      .single()

    if (error || !factura) {
      return NextResponse.json({ error: 'Factura no encontrada' }, { status: 404 })
    }

    const url = new URL(request.url)
    const metodoPago = url.searchParams.get('metodo') || 'Tarjeta de Crédito/Débito'
    const detallesPago = url.searchParams.get('detalles') || 'Aprobado de forma ficticia'

    const cliente = (factura as any).clientes || {}
    const detalles = (factura as any).detalles_factura || []
    const fecha = (factura as any).created_at ? new Date((factura as any).created_at).toLocaleString('es-MX', { timeZone: 'America/Mexico_City' }) : 'N/A'

    // CFDI 4.0 Taxes Calculations (IVA 16%)
    let subtotalAcumulado = 0
    let ivaTotal = 0

    const filasProductos = detalles.map((d: any) => {
      const cantidad = d.cantidad || 1
      const precioConIva = d.precio || 0
      const importeConIva = d.subtotal || (cantidad * precioConIva)
      
      const valorUnitarioSinIva = parseFloat((precioConIva / 1.16).toFixed(2))
      const importeSinIva = parseFloat((importeConIva / 1.16).toFixed(2))
      const ivaConcepto = parseFloat((importeConIva - importeSinIva).toFixed(2))
      
      subtotalAcumulado += importeSinIva
      ivaTotal += ivaConcepto

      return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 500; font-size: 13px;">
            ${d.productos?.nombre || 'Juguete'}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center; color: #475569; font-size: 13px;">${cantidad}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right; color: #475569; font-size: 13px;">$${valorUnitarioSinIva.toFixed(2)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right; color: #475569; font-size: 13px;">$${importeSinIva.toFixed(2)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right; color: #0f172a; font-weight: 600; font-size: 13px;">$${importeConIva.toFixed(2)}</td>
        </tr>
      `
    }).join('')

    const html = `<!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Factura ${factura.folio}</title>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          background: #f8fafc;
          color: #0f172a;
          padding: 20px 10px;
          line-height: 1.4;
        }
        
        .container {
          max-width: 850px;
          margin: 0 auto;
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 15px rgba(15, 23, 42, 0.05);
          overflow: hidden;
          border: 1px solid #e2e8f0;
          padding: 30px;
        }
        
        .print-btn {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 20px;
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 15px;
        }
        
        .print-btn button {
          font-family: 'Inter', sans-serif;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
          background: #f43f5e;
          color: white;
          box-shadow: 0 4px 10px rgba(244, 63, 94, 0.1);
        }

        .print-btn button:hover {
          background: #e11d48;
          transform: translateY(-1px);
        }
        
        /* Header layout */
        .invoice-header {
          display: grid;
          grid-template-cols: 1.3fr 1fr;
          gap: 20px;
          margin-bottom: 25px;
        }

        .logo-section h1 {
          font-size: 22px;
          font-weight: 800;
          color: #f43f5e;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 6px;
          letter-spacing: -0.5px;
        }

        .company-details {
          font-size: 11px;
          color: #475569;
          line-height: 1.5;
        }

        .folio-section {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 15px;
          text-align: right;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .folio-title {
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          color: #64748b;
          letter-spacing: 0.5px;
          margin-bottom: 2px;
        }

        .folio-number {
          font-size: 18px;
          font-weight: 800;
          color: #f43f5e;
          margin-bottom: 4px;
        }

        .folio-meta {
          font-size: 10.5px;
          color: #475569;
          line-height: 1.4;
        }
        
        /* Client Information Section */
        .client-section {
          background: #f8fafc;
          border: 1px solid #f1f5f9;
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 25px;
        }

        .client-section h3 {
          font-size: 11px;
          font-weight: 800;
          color: #0f172a;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 10px;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 4px;
        }

        .info-grid {
          display: grid;
          grid-template-cols: 1fr 1fr;
          gap: 10px 20px;
        }

        .info-row {
          display: flex;
          font-size: 12px;
          line-height: 1.4;
        }

        .info-label {
          width: 80px;
          font-weight: 600;
          color: #64748b;
        }

        .info-value {
          flex: 1;
          color: #0f172a;
          font-weight: 500;
        }

        /* Products Table styling */
        .products-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 25px;
        }

        .products-table th {
          background: #0f172a;
          color: white;
          font-weight: 700;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          padding: 8px 10px;
          border: none;
        }

        .products-table th:first-child {
          border-top-left-radius: 6px;
          border-bottom-left-radius: 6px;
          text-align: left;
        }

        .products-table th:last-child {
          border-top-right-radius: 6px;
          border-bottom-right-radius: 6px;
          text-align: right;
        }
        
        /* Totals Block styling */
        .totals-container {
          display: grid;
          grid-template-cols: 1.2fr 1fr;
          gap: 25px;
          border-top: 1px solid #f1f5f9;
          padding-top: 20px;
          margin-bottom: 20px;
        }

        .legal-note {
          font-size: 11px;
          color: #64748b;
          line-height: 1.5;
        }

        .totals-box {
          background: #f8fafc;
          border-radius: 12px;
          padding: 15px;
          border: 1px solid #f1f5f9;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: #475569;
          margin-bottom: 6px;
          font-weight: 500;
        }

        .total-row.grand-total {
          border-top: 1.5px solid #e2e8f0;
          padding-top: 8px;
          margin-top: 4px;
          margin-bottom: 0;
          font-size: 16px;
          font-weight: 800;
          color: #f43f5e;
        }
        
        .footer {
          text-align: center;
          font-size: 11px;
          color: #94a3b8;
          border-top: 1px solid #f1f5f9;
          padding-top: 15px;
          font-weight: 500;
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
            border: none;
            padding: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        
        <!-- Action Buttons (Hidden on Print) -->
        <div class="print-btn">
          <button onclick="window.print()">🖨️ Imprimir / Guardar PDF</button>
        </div>
        
        <!-- Header -->
        <div class="invoice-header">
          <div class="logo-section">
            <h1>🎈 Juguetería Feliz</h1>
            <div class="company-details">
              <strong>JUGUETERÍA FELIZ S.A. DE C.V.</strong><br>
              RFC: JFE120304AA1<br>
              Av. Principal #123, Col. Centro, CP 01000, CDMX<br>
              Contacto: contacto@jugueteriafeliz.com
            </div>
          </div>
          <div class="folio-section">
            <span class="folio-title">Factura de Venta</span>
            <span class="folio-number">${factura.folio}</span>
            <span class="folio-meta">
              <strong>Fecha:</strong> ${fecha}<br>
              <strong>Lugar de Expedición:</strong> 01000
            </span>
            ${(factura as any).pedidos?.estado === 'Pagado' ? `
              <div style="margin-top: 8px; background-color: #e8f5e9; color: #2e7d32; border: 1px solid #a5d6a7; border-radius: 6px; padding: 4px; font-size: 9px; font-weight: 800; text-align: center; text-transform: uppercase; letter-spacing: 0.5px;">
                🟢 PAGADA
              </div>
            ` : `
              <div style="margin-top: 8px; background-color: #fff9db; color: #f08c00; border: 1px solid #ffe066; border-radius: 6px; padding: 4px; font-size: 9px; font-weight: 800; text-align: center; text-transform: uppercase; letter-spacing: 0.5px;">
                🟡 PENDIENTE
              </div>
            `}
          </div>
        </div>
        
        <!-- Client Information -->
        <div class="client-section">
          <h3>Datos del Receptor</h3>
          <div class="info-grid">
            <div class="info-row">
              <span class="info-label">Cliente:</span>
              <span class="info-value">${cliente.nombre || 'PÚBLICO EN GENERAL'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">RFC:</span>
              <span class="info-value">${(cliente.rfc || 'XAXX010101000').toUpperCase()}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Dirección:</span>
              <span class="info-value">${cliente.direccion || 'No especificada'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Teléfono:</span>
              <span class="info-value">${cliente.telefono || 'No especificado'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Método Pago:</span>
              <span class="info-value" style="font-weight: 700;">${metodoPago}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Detalles:</span>
              <span class="info-value" style="color: #f43f5e; font-weight: 700; font-family: monospace;">${detallesPago}</span>
            </div>
          </div>
        </div>
        
        <!-- Products Table -->
        <table class="products-table">
          <thead>
            <tr>
              <th style="width: 50%;">Descripción del Juguete</th>
              <th style="text-align: center; width: 10%;">Cant.</th>
              <th style="text-align: right; width: 13%;">P. Unitario</th>
              <th style="text-align: right; width: 13%;">Subtotal</th>
              <th style="text-align: right; width: 14%;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${filasProductos}
          </tbody>
        </table>
        
        <!-- Totals & Legal -->
        <div class="totals-container">
          <div class="legal-note">
            <strong>Nota:</strong> Este comprobante de venta es de uso informativo. Agradecemos tu preferencia. ¡Esperamos que llenemos de sonrisas a tus pequeños de nuevo muy pronto! 🎈🧸
          </div>
          <div class="totals-box">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>$${subtotalAcumulado.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>IVA Trasladado (16%):</span>
              <span>$${ivaTotal.toFixed(2)}</span>
            </div>
            <div class="total-row grand-total">
              <span>TOTAL NETO:</span>
              <span>$${parseFloat(factura.total || 0).toFixed(2)}</span>
            </div>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          🎈 ¡Gracias por llenar tu hogar de felicidad y diversión! 🎈
        </div>
      </div>
    </body>
    </html>`

    return new NextResponse(html, { headers: { 'Content-Type': 'text/html' } })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Error al generar factura' }, { status: 500 })
  }
}