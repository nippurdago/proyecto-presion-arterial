import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useReadings } from '../hooks/useReadings'
import { Heart, Save, ArrowLeft, AlertCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

export const NewReadingPage: React.FC = () => {
  const { user } = useAuth()
  const { addReading } = useReadings()
  const navigate = useNavigate()
  const [systolic, setSystolic] = useState('')
  const [diastolic, setDiastolic] = useState('')
  const [pulse, setPulse] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!systolic || !diastolic) {
      setError('Por favor complete la presión sistólica y diastólica')
      setLoading(false)
      return
    }

    const systolicNum = parseInt(systolic)
    const diastolicNum = parseInt(diastolic)

    if (systolicNum < 50 || systolicNum > 250 || diastolicNum < 30 || diastolicNum > 150) {
      setError('Los valores de presión están fuera del rango normal')
      setLoading(false)
      return
    }

    const result = await addReading({
      systolic: systolicNum,
      diastolic: diastolicNum,
      pulse: pulse ? parseInt(pulse) : undefined,
      notes: notes.trim()
    })

    if (result.success) {
      setLoading(false)
      navigate('/dashboard')
    } else {
      setError(result.error || 'Error al guardar la lectura')
      setLoading(false)
    }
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
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Nueva Lectura</h2>
          <p className="text-gray-600">Registra tu medición de presión arterial</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3" role="alert">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                <span className="text-red-700 text-sm">{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="systolic" className="block text-lg font-medium text-gray-700 mb-3">
                  Presión Sistólica *
                </label>
                <div className="relative">
                  <input
                    id="systolic"
                    name="systolic"
                    type="number"
                    min="50"
                    max="250"
                    required
                    value={systolic}
                    onChange={(e) => setSystolic(e.target.value)}
                    className="appearance-none block w-full px-6 py-5 border-2 border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-2xl font-semibold text-center"
                    placeholder="120"
                  />
                  <span className="absolute right-6 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">
                    mmHg
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="diastolic" className="block text-lg font-medium text-gray-700 mb-3">
                  Presión Diastólica *
                </label>
                <div className="relative">
                  <input
                    id="diastolic"
                    name="diastolic"
                    type="number"
                    min="30"
                    max="150"
                    required
                    value={diastolic}
                    onChange={(e) => setDiastolic(e.target.value)}
                    className="appearance-none block w-full px-6 py-5 border-2 border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-2xl font-semibold text-center"
                    placeholder="80"
                  />
                  <span className="absolute right-6 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">
                    mmHg
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="pulse" className="block text-lg font-medium text-gray-700 mb-3">
                Pulso (opcional)
              </label>
              <div className="relative max-w-xs">
                <input
                  id="pulse"
                  name="pulse"
                  type="number"
                  min="40"
                  max="200"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  className="appearance-none block w-full px-6 py-5 border-2 border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-2xl font-semibold text-center"
                  placeholder="70"
                />
                <span className="absolute right-6 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">
                  bpm
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="notes" className="block text-lg font-medium text-gray-700 mb-3">
                Notas (opcional)
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="appearance-none block w-full px-6 py-4 border-2 border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg resize-none"
                placeholder="Ej: Después del ejercicio, en ayunas, etc."
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex justify-center items-center px-8 py-4 border border-transparent text-lg font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5 mr-3" />
                    Guardar Lectura
                  </>
                )}
              </button>

              <Link
                to="/dashboard"
                className="flex-1 sm:flex-none inline-flex justify-center items-center px-8 py-4 border border-gray-300 text-lg font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
              >
                Cancelar
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}