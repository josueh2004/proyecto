'use client'

import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: {
    padding: 30,
    backgroundColor: '#ffffff',
  },
  header: {
    marginBottom: 20,
    borderBottom: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f43f5e',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 10,
    backgroundColor: '#f3f4f6',
    padding: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  card: {
    width: '33%',
    padding: 10,
  },
  cardContent: {
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginBottom: 5,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f43f5e',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: 'center',
    fontSize: 8,
    color: '#9ca3af',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 10,
  },
})

type ReporteData = {
  fecha: string
  reportes: {
    productos: number
    clientes: number
    facturas: number
    totalVentas: number
    pedidos: number
    usuarios: number
  }
  usuario: string
  rol: string
}

export default function ReportePDF({ data }: { data: ReporteData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🎈 Juguetería Feliz</Text>
          <Text style={styles.subtitle}>Reporte de Ventas y Estadísticas</Text>
          <Text style={styles.subtitle}>Fecha: {data.fecha}</Text>
        </View>

        {/* Información del usuario */}
        <View style={styles.sectionTitle}>
          <Text>📋 Información del Reporte</Text>
        </View>
        <View style={styles.grid}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Generado por</Text>
              <Text style={styles.cardValue}>{data.usuario}</Text>
            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Rol</Text>
              <Text style={styles.cardValue}>{data.rol}</Text>
            </View>
          </View>
        </View>

        {/* Estadísticas */}
        <View>
          <Text style={styles.sectionTitle}>📊 Estadísticas Generales</Text>
          <View style={styles.grid}>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>📦 Productos</Text>
                <Text style={styles.cardValue}>{data.reportes.productos}</Text>
              </View>
            </View>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>👥 Clientes</Text>
                <Text style={styles.cardValue}>{data.reportes.clientes}</Text>
              </View>
            </View>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>🧾 Facturas</Text>
                <Text style={styles.cardValue}>{data.reportes.facturas}</Text>
              </View>
            </View>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>💰 Total Ventas</Text>
                <Text style={styles.cardValue}>${data.reportes.totalVentas.toFixed(2)}</Text>
              </View>
            </View>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>📦 Pedidos</Text>
                <Text style={styles.cardValue}>{data.reportes.pedidos}</Text>
              </View>
            </View>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>👤 Usuarios</Text>
                <Text style={styles.cardValue}>{data.reportes.usuarios}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>© {new Date().getFullYear()} Juguetería Feliz - Todos los derechos reservados</Text>
          <Text>Reporte generado el {data.fecha}</Text>
        </View>
      </Page>
    </Document>
  )
}