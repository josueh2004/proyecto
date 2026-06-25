// components/FacturaPDF.tsx
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: { 
    padding: 35, 
    fontFamily: 'Helvetica', 
    color: '#1e293b', 
    backgroundColor: '#ffffff' 
  },
  headerRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 15
  },
  brandSection: { 
    flexDirection: 'column' 
  },
  brandName: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#f43f5e', 
    marginBottom: 4 
  },
  companyDetails: { 
    fontSize: 9, 
    color: '#475569', 
    lineHeight: 1.4 
  },
  folioBox: { 
    backgroundColor: '#f8fafc', 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    borderRadius: 8, 
    padding: 10, 
    width: 200, 
    textAlign: 'right' 
  },
  folioLabel: { 
    fontSize: 8, 
    fontWeight: 'bold', 
    color: '#64748b', 
    textTransform: 'uppercase', 
    marginBottom: 2 
  },
  folioVal: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#f43f5e', 
    marginBottom: 4 
  },
  folioDate: { 
    fontSize: 8.5, 
    color: '#475569' 
  },
  clientBox: { 
    backgroundColor: '#f8fafc', 
    borderWidth: 1, 
    borderColor: '#f1f5f9', 
    borderRadius: 8, 
    padding: 12, 
    marginBottom: 20 
  },
  clientTitle: { 
    fontSize: 9, 
    fontWeight: 'bold', 
    color: '#0f172a', 
    marginBottom: 8, 
    borderBottomWidth: 1, 
    borderBottomColor: '#e2e8f0', 
    paddingBottom: 3,
    textTransform: 'uppercase'
  },
  clientGrid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between' 
  },
  clientCol: { 
    flexDirection: 'column', 
    width: '48%' 
  },
  infoRow: { 
    flexDirection: 'row', 
    marginBottom: 4, 
    fontSize: 9 
  },
  infoLabel: { 
    width: 60, 
    color: '#64748b', 
    fontWeight: 'bold' 
  },
  infoValue: { 
    flex: 1, 
    color: '#0f172a' 
  },
  table: { 
    marginTop: 5, 
    marginBottom: 20 
  },
  tableHeader: { 
    flexDirection: 'row', 
    backgroundColor: '#0f172a', 
    borderRadius: 4, 
    padding: 6 
  },
  thText: { 
    color: '#ffffff', 
    fontSize: 9, 
    fontWeight: 'bold' 
  },
  tableRow: { 
    flexDirection: 'row', 
    padding: 6, 
    borderBottomWidth: 1, 
    borderBottomColor: '#e2e8f0',
    alignItems: 'center'
  },
  colDesc: { width: '45%' },
  colQty: { width: '10%', textAlign: 'center' },
  colPrice: { width: '15%', textAlign: 'right' },
  colSub: { width: '15%', textAlign: 'right' },
  colTotal: { width: '15%', textAlign: 'right' },
  
  colDescText: { fontSize: 9, color: '#0f172a' },
  colQtyText: { fontSize: 9, color: '#475569', textAlign: 'center' },
  colPriceText: { fontSize: 9, color: '#475569', textAlign: 'right' },
  colSubText: { fontSize: 9, color: '#475569', textAlign: 'right' },
  colTotalText: { fontSize: 9, color: '#0f172a', fontWeight: 'bold', textAlign: 'right' },

  totalsSection: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 15
  },
  notesArea: { 
    width: '50%', 
    fontSize: 8, 
    color: '#64748b', 
    lineHeight: 1.4 
  },
  totalsBox: { 
    width: '45%', 
    backgroundColor: '#f8fafc', 
    borderRadius: 8, 
    padding: 10,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  totalRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 4,
    fontSize: 9,
    color: '#475569'
  },
  grandTotalRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginTop: 4, 
    paddingTop: 6, 
    borderTopWidth: 1.5, 
    borderTopColor: '#e2e8f0',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#f43f5e'
  },
  paidBadge: {
    backgroundColor: '#e8f5e9',
    color: '#2e7d32',
    borderWidth: 1,
    borderColor: '#a5d6a7',
    borderRadius: 4,
    padding: 4,
    fontSize: 8,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 6,
    textTransform: 'uppercase'
  },
  footer: { 
    position: 'absolute',
    bottom: 25,
    left: 35,
    right: 35,
    textAlign: 'center', 
    fontSize: 9, 
    color: '#94a3b8',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10
  }
})

export default function FacturaPDF({ factura }: { factura: any }) {
  const cliente = factura.clientes || {}
  const detalles = factura.detalles_factura || []
  
  // Calculate IVA 16% desglosado y filas sin reasignar variables externas
  const { subtotalAcumulado, ivaTotal, filas } = detalles.reduce((acc: any, detalle: any) => {
    const cantidad = detalle.cantidad || 1
    const precioConIva = detalle.precio || 0
    const importeConIva = detalle.subtotal || (cantidad * precioConIva)
    
    const valorUnitarioSinIva = parseFloat((precioConIva / 1.16).toFixed(2))
    const importeSinIva = parseFloat((importeConIva / 1.16).toFixed(2))
    const ivaConcepto = parseFloat((importeConIva - importeSinIva).toFixed(2))
    
    acc.subtotalAcumulado += importeSinIva
    acc.ivaTotal += ivaConcepto
    
    acc.filas.push({
      nombre: detalle.productos?.nombre || 'Juguete',
      cantidad,
      precioSinIva: valorUnitarioSinIva,
      subtotalSinIva: importeSinIva,
      totalConIva: importeConIva
    })
    
    return acc
  }, { subtotalAcumulado: 0, ivaTotal: 0, filas: [] })

  const totalCalculado = subtotalAcumulado + ivaTotal
  const fecha = new Date(factura.created_at || factura.creado_en || new Date()).toLocaleDateString('es-MX')

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <View style={styles.brandSection}>
            <Text style={styles.brandName}>🎈 Juguetería Feliz</Text>
            <Text style={styles.companyDetails}>
              JUGUETERÍA FELIZ S.A. DE C.V.{"\n"}
              RFC: JFE120304AA1{"\n"}
              Av. Principal #123, Col. Centro, CP 01000, CDMX{"\n"}
              contacto@jugueteriafeliz.com
            </Text>
          </View>
          <View style={styles.folioBox}>
            <Text style={styles.folioLabel}>Factura de Venta</Text>
            <Text style={styles.folioVal}>{factura.folio}</Text>
            <Text style={styles.folioDate}>Fecha: {fecha}</Text>
            {factura.estado_pago === 'Pagado' && (
              <Text style={styles.paidBadge}>PAGADA</Text>
            )}
          </View>
        </View>

        {/* Client Box */}
        <View style={styles.clientBox}>
          <Text style={styles.clientTitle}>Datos del Receptor</Text>
          <View style={styles.clientGrid}>
            <View style={styles.clientCol}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Cliente:</Text>
                <Text style={styles.infoValue}>{cliente.nombre || 'PÚBLICO EN GENERAL'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>RFC:</Text>
                <Text style={styles.infoValue}>{(cliente.rfc || 'XAXX010101000').toUpperCase()}</Text>
              </View>
              {factura.metodo_pago && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Método Pago:</Text>
                  <Text style={styles.infoValue}>{factura.metodo_pago}</Text>
                </View>
              )}
            </View>
            <View style={styles.clientCol}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Dirección:</Text>
                <Text style={styles.infoValue}>{cliente.direccion || 'No especificada'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Teléfono:</Text>
                <Text style={styles.infoValue}>{cliente.telefono || 'No especificado'}</Text>
              </View>
              {factura.detalles_pago && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Detalles:</Text>
                  <Text style={[styles.infoValue, { color: '#f43f5e', fontWeight: 'bold' }]}>{factura.detalles_pago}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Products Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <View style={styles.colDesc}><Text style={styles.thText}>Descripción del Juguete</Text></View>
            <View style={styles.colQty}><Text style={[styles.thText, { textAlign: 'center' }]}>Cant.</Text></View>
            <View style={styles.colPrice}><Text style={[styles.thText, { textAlign: 'right' }]}>P. Unitario</Text></View>
            <View style={styles.colSub}><Text style={[styles.thText, { textAlign: 'right' }]}>Subtotal</Text></View>
            <View style={styles.colTotal}><Text style={[styles.thText, { textAlign: 'right' }]}>Total</Text></View>
          </View>
          {filas.map((fila: any, idx: number) => (
            <View key={idx} style={styles.tableRow}>
              <View style={styles.colDesc}><Text style={styles.colDescText}>{fila.nombre}</Text></View>
              <View style={styles.colQty}><Text style={styles.colQtyText}>{fila.cantidad}</Text></View>
              <View style={styles.colPrice}><Text style={styles.colPriceText}>${fila.precioSinIva.toFixed(2)}</Text></View>
              <View style={styles.colSub}><Text style={styles.colSubText}>${fila.subtotalSinIva.toFixed(2)}</Text></View>
              <View style={styles.colTotal}><Text style={styles.colTotalText}>${fila.totalConIva.toFixed(2)}</Text></View>
            </View>
          ))}
        </View>

        {/* Totals Section */}
        <View style={styles.totalsSection}>
          <Text style={styles.notesArea}>
            Nota: Este comprobante de venta es de uso informativo. Agradecemos enormemente tu preferencia. ¡Esperamos que llenemos de sonrisas a tus pequeños de nuevo muy pronto!
          </Text>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text>Subtotal:</Text>
              <Text>${subtotalAcumulado.toFixed(2)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text>IVA (16%):</Text>
              <Text>${ivaTotal.toFixed(2)}</Text>
            </View>
            <View style={styles.grandTotalRow}>
              <Text style={{ fontWeight: 'bold' }}>TOTAL NETO:</Text>
              <Text style={{ fontWeight: 'bold' }}>${totalCalculado.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>🎈 ¡Gracias por llenar tu hogar de felicidad y diversión! 🎈</Text>
      </Page>
    </Document>
  )
}