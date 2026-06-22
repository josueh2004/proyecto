import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = createClient(supabaseUrl, supabaseKey)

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

    // Cast details to any to handle type safety
    const clientData = (factura as any).clientes || {}
    const detalles = (factura as any).detalles_factura || []

    const rfcReceptor = (clientData.rfc || 'XAXX010101000').toUpperCase().trim().replace(/[^A-Z0-9]/g, '')
    const nombreReceptor = (clientData.nombre || 'PUBLICO EN GENERAL').toUpperCase().trim()

    // CFDI 4.0 Taxes Calculations (IVA 16% separation)
    let subtotalAcumulado = 0
    let ivaTotal = 0

    const conceptosXml = detalles.map((d: any) => {
      const cantidad = d.cantidad || 1
      const precioConIva = d.precio || 0
      const importeConIva = d.subtotal || (cantidad * precioConIva)
      
      const valorUnitarioSinIva = parseFloat((precioConIva / 1.16).toFixed(2))
      const importeSinIva = parseFloat((importeConIva / 1.16).toFixed(2))
      const ivaConcepto = parseFloat((importeConIva - importeSinIva).toFixed(2))
      
      subtotalAcumulado += importeSinIva
      ivaTotal += ivaConcepto

      const prodNombre = d.productos?.nombre || 'Juguete'
      // Escape XML characters
      const prodNombreLimpio = prodNombre
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;')

      return `    <cfdi:Concepto ClaveProdServ="59141500" Cantidad="${cantidad.toFixed(2)}" ClaveUnidad="H87" Unidad="Pieza" Descripcion="${prodNombreLimpio}" ValorUnitario="${valorUnitarioSinIva.toFixed(2)}" Importe="${importeSinIva.toFixed(2)}" ObjetoImp="02">
      <cfdi:Impuestos>
        <cfdi:Traslados>
          <cfdi:Traslado Base="${importeSinIva.toFixed(2)}" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="${ivaConcepto.toFixed(2)}"/>
        </cfdi:Traslados>
      </cfdi:Impuestos>
    </cfdi:Concepto>`
    }).join('\n')

    const totalCalculado = subtotalAcumulado + ivaTotal
    
    // Dates
    const fechaEmision = (factura as any).created_at ? new Date((factura as any).created_at) : new Date()
    const fechaXml = fechaEmision.toISOString().slice(0, 19)

    // Generate standard UUID for Timbre Fiscal
    const uuid = crypto.randomUUID().toUpperCase()

    // Build XML response
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<cfdi:Comprobante 
    xmlns:cfdi="http://www.sat.gob.mx/cfd/4" 
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
    xsi:schemaLocation="http://www.sat.gob.mx/cfd/4 http://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd" 
    Version="4.0" 
    Moneda="MXN" 
    TipoDeComprobante="I" 
    Exportacion="01" 
    MetodoPago="PUE" 
    FormaPago="03"
    LugarExpedicion="01000"
    Folio="${factura.folio}" 
    Fecha="${fechaXml}" 
    SubTotal="${subtotalAcumulado.toFixed(2)}" 
    Total="${totalCalculado.toFixed(2)}">
  <cfdi:Emisor 
      Rfc="JFE120304AA1" 
      Nombre="JUGUETERIA FELIZ" 
      RegimenFiscal="601"/>
  <cfdi:Receptor 
      Rfc="${rfcReceptor}" 
      Nombre="${nombreReceptor}" 
      DomicilioFiscalReceptor="01000" 
      RegimenFiscalReceptor="605" 
      UsoCFDI="G03"/>
  <cfdi:Conceptos>
${conceptosXml}
  </cfdi:Conceptos>
  <cfdi:Impuestos TotalImpuestosTrasladados="${ivaTotal.toFixed(2)}">
    <cfdi:Traslados>
      <cfdi:Traslado Base="${subtotalAcumulado.toFixed(2)}" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="${ivaTotal.toFixed(2)}"/>
    </cfdi:Traslados>
  </cfdi:Impuestos>
  <cfdi:Complemento>
    <tfd:TimbreFiscalDigital 
        xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital" 
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sat.gob.mx/TimbreFiscalDigital http://www.sat.gob.mx/sitio_internet/cfd/TimbreFiscalDigital/TimbreFiscalDigitalv11.xsd" 
        Version="1.1" 
        UUID="${uuid}" 
        FechaTimbrado="${fechaXml}" 
        RfcProvCertif="SAT970701NN3" 
        SelloCFD="SelloCFDFicticioBase64String..." 
        SelloSAT="SelloSATFicticioBase64String..."/>
  </cfdi:Complemento>
</cfdi:Comprobante>`

    return new NextResponse(xml, {
      headers: {
        'Content-Type': 'application/xml',
        'Content-Disposition': `attachment; filename="factura_${factura.folio}.xml"`
      }
    })

  } catch (error: any) {
    console.error('Error al generar XML:', error)
    return NextResponse.json({ error: error.message || 'Error al generar XML' }, { status: 500 })
  }
}
