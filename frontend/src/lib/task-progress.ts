/**
 * El porcentaje de tareas hechas, como un entero de 0 a 100.
 *
 * Se redondea, pero nunca hasta los extremos: 199 de 200 no es «100 %» ni 1 de
 * 300 es «0 %». Al lado va el recuento, y un porcentaje que lo contradice
 * miente aunque el redondeo sea correcto.
 */
export function donePercentage(done: number, total: number): number {
  if (done <= 0 || total <= 0) return 0
  if (done >= total) return 100

  return Math.min(99, Math.max(1, Math.round((done / total) * 100)))
}
