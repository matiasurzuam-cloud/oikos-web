import menuData from '@/data/menu.json'

// ─── Types ────────────────────────────────────────────────────────────────────
export interface RawMenuItem {
  id: string
  nombre: string
  descripcion: string
  imagen: string
  precio?: number | null
  precioIndividual?: number
  precioGrande?: number
  precioX2?: number
}
interface RawCategory { categoria: string; slug: string; items: RawMenuItem[] }

export type PriceInfo =
  | { kind: 'single'; price: number }
  | { kind: 'unset' }
  | { kind: 'variant'; individual: number; grande: number }
  | { kind: 'x2'; price: number }

export interface MenuItem {
  id: string
  name: string
  description: string
  image: string
  category: string
  price: PriceInfo
  agotado: boolean
}

export interface CartItem { cartId: string; name: string; unitPrice: number; qty: number; image: string }

// Cambios que el admin guarda en Appwrite sobre un plato de menu.json (una fila por id de plato).
// Los campos vacíos/null mantienen el valor original del JSON.
export interface CartaOverride {
  precio?: number | null
  precioIndividual?: number | null
  precioGrande?: number | null
  precioX2?: number | null
  agotado?: boolean | null
}
export type CartaOverrides = Record<string, CartaOverride>

// ─── Data ─────────────────────────────────────────────────────────────────────
export function classifyPrice(item: RawMenuItem): PriceInfo {
  if (item.precioIndividual != null && item.precioGrande != null) {
    return { kind: 'variant', individual: item.precioIndividual, grande: item.precioGrande }
  }
  if (item.precioX2 != null) return { kind: 'x2', price: item.precioX2 }
  if (item.precio != null) return { kind: 'single', price: item.precio }
  return { kind: 'unset' }
}

const CATEGORY_ICONS: Record<string, string> = {
  churrasco: '🥩',
  ave: '🍗',
  mechada: '🌯',
  lomo: '🥖',
  'al-plato': '🍽️',
  pizzas: '🍕',
  cafeteria: '☕',
  postres: '🍰',
  'papas-y-snacks': '🍟',
  'tragos-y-cocteles': '🍹',
  almuerzos: '🍲',
}

export const CARTA = (menuData as { carta: RawCategory[] }).carta

export const CATS = CARTA.map(cat => ({ key: cat.slug, icon: CATEGORY_ICONS[cat.slug] ?? '✦', label: cat.categoria }))

// Aplica los cambios del admin sobre el plato original
export function applyOverride(item: RawMenuItem, o?: CartaOverride): RawMenuItem {
  if (!o) return item
  const pick = (v: number | null | undefined, base: number | null | undefined) => (v != null ? v : base ?? undefined)
  return {
    ...item,
    precio: pick(o.precio, item.precio),
    precioIndividual: pick(o.precioIndividual, item.precioIndividual),
    precioGrande: pick(o.precioGrande, item.precioGrande),
    precioX2: pick(o.precioX2, item.precioX2),
  }
}

export function buildMenu(overrides: CartaOverrides = {}): MenuItem[] {
  return CARTA.flatMap(cat =>
    cat.items.map(raw => {
      const item = applyOverride(raw, overrides[raw.id])
      return {
        id: item.id,
        name: item.nombre,
        description: item.descripcion,
        image: item.imagen,
        category: cat.slug,
        price: classifyPrice(item),
        agotado: Boolean(overrides[raw.id]?.agotado),
      }
    })
  )
}

export const GALLERY = [
  { url:'/images/general-mesas.webp',      label:'Comedor Principal'    },
  { url:'/images/entrada-terraza.webp',    label:'Entrada y Terraza'    },
  { url:'/images/pasteleria.webp',         label:'Pastelería Artesanal' },
]

export const MARQUEE = ['Artesanal','Molina · Chile','Masas Caseras','Cafetería de Autor','Pizzas al Horno','Happy Hour','Tradición Molinense']
