import { BloodPressureCategory } from '../types/reading'

export function calculateBloodPressureCategory(
  systolic: number,
  diastolic: number
): BloodPressureCategory {
  // Crisis Hipertensiva
  if (systolic >= 180 || diastolic >= 120) {
    return 'Crisis Hipertensiva'
  }
  
  // Hipertensión Etapa 2
  if (systolic >= 140 || diastolic >= 90) {
    return 'Hipertensión Etapa 2'
  }
  
  // Hipertensión Etapa 1
  if (systolic >= 130 || diastolic >= 80) {
    return 'Hipertensión Etapa 1'
  }
  
  // Elevada
  if (systolic >= 120 && diastolic < 80) {
    return 'Elevada'
  }
  
  // Normal
  return 'Normal'
}

export function getCategoryColor(category: BloodPressureCategory): string {
  switch (category) {
    case 'Normal':
      return 'green'
    case 'Elevada':
      return 'yellow'
    case 'Hipertensión Etapa 1':
      return 'orange'
    case 'Hipertensión Etapa 2':
      return 'red'
    case 'Crisis Hipertensiva':
      return 'red'
    default:
      return 'gray'
  }
}

export function getCategoryBadgeColor(category: BloodPressureCategory): string {
  const color = getCategoryColor(category)
  switch (color) {
    case 'green':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'yellow':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'orange':
      return 'bg-orange-100 text-orange-800 border-orange-200'
    case 'red':
      return 'bg-red-100 text-red-800 border-red-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}