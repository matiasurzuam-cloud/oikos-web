import { Client, Account, TablesDB, Query, ID, type Models } from 'appwrite'
import type { CartaOverride, CartaOverrides } from '@/data/carta'
import type { PlatoDelDiaRow } from '@/components/Promos'

export const APPWRITE_DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID ?? ''
// ID de la colección/tabla (según la versión de tu consola Appwrite) donde viven las filas de promociones.
// Todas las filas de abajo reutilizan las mismas columnas ya existentes: nombre, descripcion, precio, activo.
export const APPWRITE_COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID ?? ''
// Tabla opcional con los cambios de la carta (precios y platos agotados). Si no está configurada,
// la carta se muestra tal cual viene en src/data/menu.json.
export const APPWRITE_CARTA_TABLE_ID = import.meta.env.VITE_APPWRITE_CARTA_TABLE_ID ?? ''

export const PROMO_PIZZA_DEL_MES_ROW_ID = 'promo-pizza-del-mes'

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID

export const isAppwriteConfigured = Boolean(endpoint && projectId && APPWRITE_DATABASE_ID && APPWRITE_COLLECTION_ID)
export const isCartaConfigured = isAppwriteConfigured && Boolean(APPWRITE_CARTA_TABLE_ID)

const client = new Client()
if (endpoint && projectId) {
  client.setEndpoint(endpoint).setProject(projectId)
}

export const account = new Account(client)
export const tablesDB = new TablesDB(client)

interface CartaOverrideRow extends Models.Row, CartaOverride {}

export async function fetchCartaOverrides(): Promise<CartaOverrides> {
  if (!isCartaConfigured) return {}
  const res = await tablesDB.listRows<CartaOverrideRow>({ databaseId: APPWRITE_DATABASE_ID, tableId: APPWRITE_CARTA_TABLE_ID, queries: [Query.limit(500)] })
  return Object.fromEntries(res.rows.map(r => [r.$id, {
    precio: r.precio, precioIndividual: r.precioIndividual, precioGrande: r.precioGrande, precioX2: r.precioX2, agotado: r.agotado,
  }]))
}

export async function saveCartaOverride(itemId: string, data: CartaOverride) {
  return tablesDB.upsertRow<CartaOverrideRow>({ databaseId: APPWRITE_DATABASE_ID, tableId: APPWRITE_CARTA_TABLE_ID, rowId: itemId, data })
}

// ─── Almuerzo del día ─────────────────────────────────────────────────────────
// Cada plato es una fila de la tabla de promos. Un plato está "publicado hoy" si está activo y se
// guardó (o se volvió a publicar) desde la medianoche de Chile. Así el almuerzo de ayer se retira solo.

// Medianoche de hoy en Chile, en formato ISO (UTC), para comparar con $updatedAt
export function inicioDelDiaChile(now = new Date()): string {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  const offset = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Santiago', timeZoneName: 'shortOffset' })
    .formatToParts(now).find(p => p.type === 'timeZoneName')?.value ?? 'GMT-3'
  const m = offset.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/)
  const tz = m ? `${m[1]}${m[2].padStart(2, '0')}:${m[3] ?? '00'}` : '-03:00'
  return new Date(`${ymd}T00:00:00${tz}`).toISOString()
}

const promosTable = () => ({ databaseId: APPWRITE_DATABASE_ID, tableId: APPWRITE_COLLECTION_ID })

export async function fetchAlmuerzosHoy(): Promise<PlatoDelDiaRow[]> {
  const res = await tablesDB.listRows<PlatoDelDiaRow>({ ...promosTable(), queries: [
    Query.equal('activo', true),
    Query.greaterThanEqual('$updatedAt', inicioDelDiaChile()),
    Query.notEqual('$id', PROMO_PIZZA_DEL_MES_ROW_ID),
    Query.orderAsc('$updatedAt'),
    Query.limit(12),
  ] })
  return res.rows
}

// Platos publicados antes, del más reciente al más antiguo, para volver a publicarlos con un toque
export async function fetchHistorialAlmuerzos(): Promise<PlatoDelDiaRow[]> {
  const res = await tablesDB.listRows<PlatoDelDiaRow>({ ...promosTable(), queries: [
    Query.notEqual('$id', PROMO_PIZZA_DEL_MES_ROW_ID),
    Query.orderDesc('$updatedAt'),
    Query.limit(100),
  ] })
  return res.rows
}

// Publica un plato para hoy. Si ya existe una fila con ese id, la reutiliza (no se duplican platos).
export async function publicarAlmuerzo(data: { nombre: string; descripcion: string; precio: string }, rowId?: string) {
  const row = { ...data, activo: true }
  return rowId
    ? tablesDB.updateRow<PlatoDelDiaRow>({ ...promosTable(), rowId, data: row })
    : tablesDB.createRow<PlatoDelDiaRow>({ ...promosTable(), rowId: ID.unique(), data: row })
}

export async function quitarAlmuerzo(rowId: string) {
  return tablesDB.updateRow<PlatoDelDiaRow>({ ...promosTable(), rowId, data: { activo: false } })
}
