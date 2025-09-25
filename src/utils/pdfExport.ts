import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { Reading, ReadingStats } from '../types/reading'

export const exportToPDF = async (
  readings: Reading[],
  stats: ReadingStats,
  userEmail: string
) => {
  const pdf = new jsPDF()
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  let yPosition = 20

  // Header
  pdf.setFontSize(20)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Reporte de Presión Arterial', pageWidth / 2, yPosition, { align: 'center' })
  
  yPosition += 10
  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'normal')
  pdf.text(`Usuario: ${userEmail}`, pageWidth / 2, yPosition, { align: 'center' })
  
  yPosition += 5
  pdf.text(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, pageWidth / 2, yPosition, { align: 'center' })
  
  yPosition += 20

  // Statistics Section
  pdf.setFontSize(16)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Estadísticas Generales', 20, yPosition)
  yPosition += 15

  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'normal')
  
  const statsText = [
    `Total de lecturas: ${stats.totalReadings}`,
    `Promedio sistólica: ${stats.avgSystolic} mmHg`,
    `Promedio diastólica: ${stats.avgDiastolic} mmHg`,
    `Promedio pulso: ${stats.avgPulse > 0 ? stats.avgPulse + ' bpm' : 'N/A'}`
  ]

  statsText.forEach(text => {
    pdf.text(text, 20, yPosition)
    yPosition += 8
  })

  yPosition += 10

  // Category Distribution
  pdf.setFontSize(16)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Distribución por Categoría AHA', 20, yPosition)
  yPosition += 15

  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'normal')

  Object.entries(stats.categoryDistribution).forEach(([category, count]) => {
    const percentage = stats.totalReadings > 0 ? Math.round((count / stats.totalReadings) * 100) : 0
    pdf.text(`${category}: ${count} lecturas (${percentage}%)`, 20, yPosition)
    yPosition += 8
  })

  // New page for readings
  pdf.addPage()
  yPosition = 20

  pdf.setFontSize(16)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Historial de Lecturas', 20, yPosition)
  yPosition += 15

  // Table headers
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Fecha', 20, yPosition)
  pdf.text('Sistólica', 60, yPosition)
  pdf.text('Diastólica', 90, yPosition)
  pdf.text('Pulso', 120, yPosition)
  pdf.text('Categoría', 145, yPosition)
  
  yPosition += 5
  pdf.line(20, yPosition, pageWidth - 20, yPosition) // Header line
  yPosition += 10

  // Readings data
  pdf.setFont('helvetica', 'normal')
  
  readings.slice(0, 30).forEach((reading) => { // Limit to 30 most recent
    if (yPosition > pageHeight - 30) {
      pdf.addPage()
      yPosition = 20
    }

    const date = new Date(reading.created_at).toLocaleDateString('es-ES')
    pdf.text(date, 20, yPosition)
    pdf.text(reading.systolic.toString(), 60, yPosition)
    pdf.text(reading.diastolic.toString(), 90, yPosition)
    pdf.text(reading.pulse?.toString() || '-', 120, yPosition)
    pdf.text(reading.category, 145, yPosition)
    
    yPosition += 8
  })

  // Footer
  const totalPages = pdf.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i)
    pdf.setFontSize(8)
    pdf.setFont('helvetica', 'normal')
    pdf.text(
      `Página ${i} de ${totalPages} - Generado por Presión Fácil`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    )
  }

  // Save the PDF
  const fileName = `presion-arterial-${new Date().toISOString().split('T')[0]}.pdf`
  pdf.save(fileName)
}

export const exportChartToPDF = async (chartElementId: string, userEmail: string) => {
  const chartElement = document.getElementById(chartElementId)
  if (!chartElement) return

  try {
    const canvas = await html2canvas(chartElement, {
      backgroundColor: '#ffffff',
      scale: 2
    })

    const pdf = new jsPDF()
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()

    // Header
    pdf.setFontSize(20)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Gráfico de Tendencias - Presión Arterial', pageWidth / 2, 20, { align: 'center' })
    
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`Usuario: ${userEmail}`, pageWidth / 2, 30, { align: 'center' })
    pdf.text(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, pageWidth / 2, 40, { align: 'center' })

    // Add chart image
    const imgData = canvas.toDataURL('image/png')
    const imgWidth = pageWidth - 40
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    pdf.addImage(imgData, 'PNG', 20, 60, imgWidth, imgHeight)

    // Save
    const fileName = `grafico-presion-${new Date().toISOString().split('T')[0]}.pdf`
    pdf.save(fileName)
  } catch (error) {
    console.error('Error exporting chart to PDF:', error)
  }
}