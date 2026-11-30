import type { Models } from 'appwrite'

// ─── Promos (Plato del Día / Pizza del Mes) ───────────────────────────────────
// Se muestran en la pizarra "Hoy" de la portada (ver Hero.tsx) y se editan desde el panel admin.
export interface PlatoDelDia { activo: boolean; nombre: string; descripcion: string; precio: string }
export interface PlatoDelDiaRow extends Models.Row, PlatoDelDia {}

export const EMPTY_PROMO: PlatoDelDia = { activo: false, nombre: '', descripcion: '', precio: '' }
