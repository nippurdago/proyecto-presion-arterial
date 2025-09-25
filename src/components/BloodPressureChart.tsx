import React from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import { Reading } from '../types/reading'

interface BloodPressureChartProps {
  readings: Reading[]
  days?: number
}

export const BloodPressureChart: React.FC<BloodPressureChartProps> = ({ 
  readings, 
  days = 30 
}) => {
  // Filter readings by days and prepare data for chart
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)

  const filteredReadings = readings
    .filter(reading => new Date(reading.created_at) >= cutoffDate)
    .slice(0, 20) // Limit to last 20 readings for better visualization
    .reverse() // Show chronological order

  const chartData = filteredReadings.map((reading, index) => ({
    date: new Date(reading.created_at).toLocaleDateString('es-ES', {
      month: 'short',
      day: 'numeric'
    }),
    sistólica: reading.systolic,
    diastólica: reading.diastolic,
    pulso: reading.pulse || null,
    fullDate: reading.created_at
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-sm">
              <span className="text-red-600">Sistólica:</span> {data.sistólica} mmHg
            </p>
            <p className="text-sm">
              <span className="text-blue-600">Diastólica:</span> {data.diastólica} mmHg
            </p>
            {data.pulso && (
              <p className="text-sm">
                <span className="text-green-600">Pulso:</span> {data.pulso} bpm
              </p>
            )}
          </div>
        </div>
      )
    }
    return null
  }

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <p className="text-gray-600 mb-2">No hay datos suficientes para mostrar el gráfico</p>
          <p className="text-sm text-gray-500">Registra al menos 2 lecturas para ver las tendencias</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            stroke="#6b7280"
            fontSize={12}
          />
          <YAxis 
            stroke="#6b7280"
            fontSize={12}
            domain={['dataMin - 10', 'dataMax + 10']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line
            type="monotone"
            dataKey="sistólica"
            stroke="#dc2626"
            strokeWidth={2}
            dot={{ fill: '#dc2626', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#dc2626', strokeWidth: 2 }}
          />
          <Line
            type="monotone"
            dataKey="diastólica"
            stroke="#2563eb"
            strokeWidth={2}
            dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#2563eb', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}