import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useReadings } from '../hooks/useReadings'
import { BloodPressureChart } from '../components/BloodPressureChart'
import { exportToPDF, exportChartToPDF } from '../utils/pdfExport'
import { Heart, ArrowLeft, TrendingUp, Download } from 'lucide-react'
import { Link } from 'react-router-dom'

export const ReportsPage: React.FC = () => {
  const { user } = useAuth()
  const { readings, loading, getStats } = useReadings()
  const stats = getStats()

  const handleExportPDF = async () => {
    if (!user) return
    await exportToPDF(readings, stats, user.email)
  }

  const handleExportChart = async () => {
    if (!user) return
    await exportChartToPDF('blood-pressure-chart', user.email)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Volver al Dashboard
              </Link>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                <Heart className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">
                Presión Fácil
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Reportes y Análisis</h2>
          <p className="text-gray-600">Visualiza tendencias y patrones en tus lecturas</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Promedio Sistólica</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.avgSystolic > 0 ? `${stats.avgSystolic} mmHg` : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Promedio Diastólica</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.avgDiastolic > 0 ? `${stats.avgDiastolic} mmHg` : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                  <Heart className="h-5 w-5 text-red-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Promedio Pulso</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.avgPulse > 0 ? `${stats.avgPulse} bpm` : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Chart Placeholder */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Tendencia de Presión Arterial</h3>
            <button 
              onClick={handleExportChart}
              disabled={readings.length < 2}
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-3 w-3 mr-1" />
              Exportar Gráfico
              </button>
          </div>
          <div className="p-6" id="blood-pressure-chart">
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Cargando gráfico...</p>
                </div>
              </div>
            ) : (
              <BloodPressureChart readings={readings} />
            )}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Distribución por Categoría AHA</h3>
            <button 
              onClick={handleExportPDF}
              disabled={readings.length === 0}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar PDF
            </button>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="text-2xl font-bold text-green-800 mb-1">
                  {stats.totalReadings > 0 ? Math.round((stats.categoryDistribution.Normal / stats.totalReadings) * 100) : 0}%
                </div>
                <div className="text-sm text-green-700">Normal</div>
                <div className="text-xs text-green-600 mt-1">&lt;120/80</div>
                <div className="text-xs text-green-600 mt-1">({stats.categoryDistribution.Normal} lecturas)</div>
              </div>
              
              <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="text-2xl font-bold text-yellow-800 mb-1">
                  {stats.totalReadings > 0 ? Math.round((stats.categoryDistribution.Elevada / stats.totalReadings) * 100) : 0}%
                </div>
                <div className="text-sm text-yellow-700">Elevada</div>
                <div className="text-xs text-yellow-600 mt-1">120-129/&lt;80</div>
                <div className="text-xs text-yellow-600 mt-1">({stats.categoryDistribution.Elevada} lecturas)</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div className="text-2xl font-bold text-orange-800 mb-1">
                  {stats.totalReadings > 0 ? Math.round((stats.categoryDistribution['Hipertensión Etapa 1'] / stats.totalReadings) * 100) : 0}%
                </div>
                <div className="text-sm text-orange-700">Etapa 1</div>
                <div className="text-xs text-orange-600 mt-1">130-139/80-89</div>
                <div className="text-xs text-orange-600 mt-1">({stats.categoryDistribution['Hipertensión Etapa 1']} lecturas)</div>
              </div>
              
              <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="text-2xl font-bold text-red-800 mb-1">
                  {stats.totalReadings > 0 ? Math.round((stats.categoryDistribution['Hipertensión Etapa 2'] / stats.totalReadings) * 100) : 0}%
                </div>
                <div className="text-sm text-red-700">Etapa 2</div>
                <div className="text-xs text-red-600 mt-1">≥140/90</div>
                <div className="text-xs text-red-600 mt-1">({stats.categoryDistribution['Hipertensión Etapa 2']} lecturas)</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}