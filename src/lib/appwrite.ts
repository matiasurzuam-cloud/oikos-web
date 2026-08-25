import { Client, Account, TablesDB } from 'appwrite'

export const APPWRITE_DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID ?? ''
// ID de la colección/tabla (según la versión de tu consola Appwrite) donde viven las filas de promociones.
// Todas las filas de abajo reutilizan las mismas columnas ya existentes: nombre, descripcion, precio, activo.
export const APPWRITE_COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID ?? ''

// Hasta 6 "Platos del Día" mostrados juntos en el hero. El primer id se mantiene igual al de siempre
// para conservar el dato ya cargado por el usuario.
export const PLATO_DEL_DIA_ROW_IDS = [
  'plato-del-dia', 'plato-del-dia-2', 'plato-del-dia-3',
  'plato-del-dia-4', 'plato-del-dia-5', 'plato-del-dia-6',
] as const

export const PROMO_PIZZA_DEL_MES_ROW_ID = 'promo-pizza-del-mes'

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID

export const isAppwriteConfigured = Boolean(endpoint && projectId && APPWRITE_DATABASE_ID && APPWRITE_COLLECTION_ID)

const client = new Client()
if (endpoint && projectId) {
  client.setEndpoint(endpoint).setProject(projectId)
}

export const account = new Account(client)
export const tablesDB = new TablesDB(client)
