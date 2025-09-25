export interface Reading {
  id: string
  user_id: string
  systolic: number
  diastolic: number
  pulse?: number
  notes?: string
  category: string
  created_at: string
}

export interface NewReading {
  systolic: number
  diastolic: number
  pulse?: number
  notes?: string
}

export type BloodPressureCategory = 
  | 'Normal'
  | 'Elevada'
  | 'Hipertensión Etapa 1'
  | 'Hipertensión Etapa 2'
  | 'Crisis Hipertensiva'

export interface ReadingStats {
  avgSystolic: number
  avgDiastolic: number
  avgPulse: number
  totalReadings: number
  categoryDistribution: Record<BloodPressureCategory, number>
}