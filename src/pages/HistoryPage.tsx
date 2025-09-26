import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useReadings } from '../hooks/useReadings'
import { getCategoryBadgeColor } from '../lib/bloodPressure'
import { exportToPDF } from '../utils/pdfExport'
import { Heart, ArrowLeft, Calendar, TrendingUp, Download, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BloodPressureChart } from '../components/BloodPressureChart'

export const HistoryPage: React.FC = () => {
  const { user } = useAuth()
  const { readings, loading, getStats, deleteReading } = useReadings()
  const [showChart, setShowChart] = useState(false)

  const handleExportPDF = async () => {
    if (!user) return
    const stats = getStats()
    await exportToPDF(readings, stats, user.email)
  }

  const handleDelete = async (readingId: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta lectura?')) {
      const { success, error } = await deleteReading(readingId)
      if (!success) {
        alert(error)
      }
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Historial de Lecturas</h2>
          <p className="text-gray-600">Todas tus mediciones de presión arterial</p>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-gray-500" />
                <span className="text-sm text-gray-700">
                  {readings.length} lecturas registradas
                </span>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button 
                onClick={() => setShowChart(!showChart)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {showChart ? <X className="h-4 w-4 mr-2" /> : <TrendingUp className="h-4 w-4 mr-2" />}
                {showChart ? 'Ocultar Gráfico' : 'Ver Gráfico'}
              </button>
              <button 
                onClick={handleExportPDF}
                disabled={readings.length === 0}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar PDF
              </button>
            </div>
          </div>
        </div>

        {showChart && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Tendencias de Presión Arterial (Últimos 30 días)</h3>
            <BloodPressureChart readings={readings} />
          </div>
        )}

        {/* Readings List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Lecturas Recientes</h3>
          </div>
          
          {loading ? (
            <div className="p-6">
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Cargando historial...</p>
              </div>
            </div>
          ) : readings.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {(() => {
                const items = [];
                for (let i = 0; i < readings.length; i++) {
                  const reading = readings[i];
                  items.push(
                    <div key={reading.id} className="p-6 hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4 mb-2">
                            <div className="flex items-center space-x-2">
                              <span className="text-2xl font-bold text-gray-900">
                                {`${reading.systolic}/${reading.diastolic}`}
                              </span>
                              <span className="text-sm text-gray-500">mmHg</span>
                            </div>
                            
                            {reading.pulse && (
                              <div className="flex items-center space-x-2">
                                <Heart className="h-4 w-4 text-red-500" />
                                <span className="text-lg font-medium text-gray-700">
                                  {reading.pulse}
                                </span>
                                <span className="text-sm text-gray-500">bpm</span>
                              </div>
                            )}
                            
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryBadgeColor(reading.category as any)}`}>
                              {reading.category}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>{formatDate(reading.created_at)}</span>
                            </div>
                          </div>
                          
                          {reading.notes && (
                            <p className="mt-2 text-sm text-gray-600 italic">
                              "{reading.notes}"
                            </p>
                          )}
                        </div>
                        <div className="flex-shrink-0">
                          <button 
                            onClick={() => handleDelete(reading.id)}
                            className="inline-flex items-center p-2 border border-transparent rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }
                return items;
              })()}
            </div>
          ) : (
            <div className="p-6">
              <div className="text-center py-12">
                <Heart className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">No hay lecturas registradas</h4>
                <p className="text-gray-600 mb-6">Comienza registrando tu primera lectura de presión arterial</p>
                <Link
                  to="/new-reading"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Nueva Lectura
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
