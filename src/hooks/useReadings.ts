import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Reading, NewReading, ReadingStats } from '../types/reading'
import { calculateBloodPressureCategory } from '../lib/bloodPressure'
import { useAuth } from '../contexts/AuthContext'

export function useReadings() {
  const { user } = useAuth()
  const [readings, setReadings] = useState<Reading[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchReadings = async () => {
    if (!user) return

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('readings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setReadings(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar lecturas')
    } finally {
      setLoading(false)
    }
  }

  const addReading = async (newReading: NewReading): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Usuario no autenticado' }

    try {
      const category = calculateBloodPressureCategory(newReading.systolic, newReading.diastolic)
      
      const { error } = await supabase
        .from('readings')
        .insert([{
          user_id: user.id,
          systolic: newReading.systolic,
          diastolic: newReading.diastolic,
          pulse: newReading.pulse || null,
          notes: newReading.notes || '',
          category
        }])

      if (error) throw error

      await fetchReadings() // Refresh the list
      return { success: true }
    } catch (err) {
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Error al guardar lectura' 
      }
    }
  }

  const getStats = (): ReadingStats => {
    if (readings.length === 0) {
      return {
        avgSystolic: 0,
        avgDiastolic: 0,
        avgPulse: 0,
        totalReadings: 0,
        categoryDistribution: {
          'Normal': 0,
          'Elevada': 0,
          'Hipertensión Etapa 1': 0,
          'Hipertensión Etapa 2': 0,
          'Crisis Hipertensiva': 0
        }
      }
    }

    const totalSystolic = readings.reduce((sum, r) => sum + r.systolic, 0)
    const totalDiastolic = readings.reduce((sum, r) => sum + r.diastolic, 0)
    const readingsWithPulse = readings.filter(r => r.pulse)
    const totalPulse = readingsWithPulse.reduce((sum, r) => sum + (r.pulse || 0), 0)

    const categoryDistribution = readings.reduce((acc, reading) => {
      acc[reading.category as keyof typeof acc] = (acc[reading.category as keyof typeof acc] || 0) + 1
      return acc
    }, {
      'Normal': 0,
      'Elevada': 0,
      'Hipertensión Etapa 1': 0,
      'Hipertensión Etapa 2': 0,
      'Crisis Hipertensiva': 0
    })

    return {
      avgSystolic: Math.round(totalSystolic / readings.length),
      avgDiastolic: Math.round(totalDiastolic / readings.length),
      avgPulse: readingsWithPulse.length > 0 ? Math.round(totalPulse / readingsWithPulse.length) : 0,
      totalReadings: readings.length,
      categoryDistribution
    }
  }

  useEffect(() => {
    fetchReadings()
  }, [user])

  const deleteReading = async (readingId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Usuario no autenticado' };

    try {
      const { error } = await supabase
        .from('readings')
        .delete()
        .eq('id', readingId)
        .eq('user_id', user.id);

      if (error) throw error;

      setReadings(prevReadings => prevReadings.filter(r => r.id !== readingId));
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Error al eliminar lectura',
      };
    }
  };

  return {
    readings,
    loading,
    error,
    addReading,
    getStats,
    deleteReading,
    refetch: fetchReadings,
  };
}