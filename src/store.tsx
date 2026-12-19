import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import { createSeedState } from './data/seed'
import {
  applyRecipe,
  ingredientMap,
  recipeCost,
} from './lib/calc'
import { uid } from './lib/format'
import type {
  AppState,
  Area,
  CartLine,
  Ingredient,
  Product,
  Sale,
} from './types'

const STORAGE_KEY = 'ballena-vibes-dashboard-v1'

type Action =
  | { type: 'hydrate'; state: AppState }
  | { type: 'reset' }
  | { type: 'record-sale'; sale: Sale; ingredients: Ingredient[] }
  | { type: 'void-sale'; saleId: string }
  | { type: 'upsert-ingredient'; ingredient: Ingredient }
  | { type: 'delete-ingredient'; id: string }
  | { type: 'restock'; id: string; quantity: number; unitCost?: number }
  | { type: 'upsert-product'; product: Product }
  | { type: 'delete-product'; id: string }

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createSeedState()
    const parsed = JSON.parse(raw) as AppState
    if (!parsed.ingredients || !parsed.products || !parsed.sales) {
      return createSeedState()
    }
    return parsed
  } catch {
    return createSeedState()
  }
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'hydrate':
      return action.state
    case 'reset':
      return createSeedState()
    case 'record-sale':
      return {
        ...state,
        sales: [action.sale, ...state.sales],
        ingredients: action.ingredients,
      }
    case 'void-sale': {
      const sale = state.sales.find((item) => item.id === action.saleId)
      if (!sale) return state
      let ingredients = state.ingredients
      for (const item of sale.items) {
        const product = state.products.find((entry) => entry.id === item.productId)
        if (!product) continue
        ingredients = applyRecipe(ingredients, product, item.qty, 1)
      }
      return {
        ...state,
        ingredients,
        sales: state.sales.filter((item) => item.id !== action.saleId),
      }
    }
    case 'upsert-ingredient': {
      const exists = state.ingredients.some((item) => item.id === action.ingredient.id)
      return {
        ...state,
        ingredients: exists
          ? state.ingredients.map((item) =>
              item.id === action.ingredient.id ? action.ingredient : item,
            )
          : [...state.ingredients, action.ingredient],
      }
    }
    case 'delete-ingredient':
      return {
        ...state,
        ingredients: state.ingredients.filter((item) => item.id !== action.id),
        products: state.products.map((product) => ({
          ...product,
          recipe: product.recipe.filter((line) => line.ingredientId !== action.id),
        })),
      }
    case 'restock':
      return {
        ...state,
        ingredients: state.ingredients.map((item) =>
          item.id === action.id
            ? {
                ...item,
                stock: item.stock + action.quantity,
                unitCost: action.unitCost ?? item.unitCost,
              }
            : item,
        ),
      }
    case 'upsert-product': {
      const exists = state.products.some((item) => item.id === action.product.id)
      return {
        ...state,
        products: exists
          ? state.products.map((item) =>
              item.id === action.product.id ? action.product : item,
            )
          : [...state.products, action.product],
      }
    }
    case 'delete-product':
      return {
        ...state,
        products: state.products.filter((item) => item.id !== action.id),
      }
    default:
      return state
  }
}

interface StoreValue {
  state: AppState
  recordSale: (area: Area, cart: CartLine[], note: string) => Sale | null
  voidSale: (saleId: string) => void
  upsertIngredient: (ingredient: Ingredient) => void
  deleteIngredient: (id: string) => void
  restock: (id: string, quantity: number, unitCost?: number) => void
  upsertProduct: (product: Product) => void
  deleteProduct: (id: string) => void
  resetDemo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo<StoreValue>(() => {
    return {
      state,
      recordSale(area, cart, note) {
        if (cart.length === 0) return null
        const costs = ingredientMap(state.ingredients)
        const items = cart.map((line) => {
          const product = state.products.find((item) => item.id === line.productId)
          if (!product) {
            throw new Error('Producto no encontrado')
          }
          return {
            productId: product.id,
            name: product.name,
            qty: line.qty,
            unitPrice: product.price,
            unitCost: recipeCost(product, costs),
          }
        })
        let ingredients = state.ingredients
        for (const line of cart) {
          const product = state.products.find((item) => item.id === line.productId)
          if (!product) continue
          ingredients = applyRecipe(ingredients, product, line.qty, -1)
        }
        const total = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0)
        const cost = items.reduce((sum, item) => sum + item.unitCost * item.qty, 0)
        const sale: Sale = {
          id: uid('venta'),
          createdAt: new Date().toISOString(),
          area,
          items,
          total,
          cost,
          profit: total - cost,
          note,
        }
        dispatch({ type: 'record-sale', sale, ingredients })
        return sale
      },
      voidSale(saleId) {
        dispatch({ type: 'void-sale', saleId })
      },
      upsertIngredient(ingredient) {
        dispatch({ type: 'upsert-ingredient', ingredient })
      },
      deleteIngredient(id) {
        dispatch({ type: 'delete-ingredient', id })
      },
      restock(id, quantity, unitCost) {
        dispatch({ type: 'restock', id, quantity, unitCost })
      },
      upsertProduct(product) {
        dispatch({ type: 'upsert-product', product })
      },
      deleteProduct(id) {
        dispatch({ type: 'delete-product', id })
      },
      resetDemo() {
        dispatch({ type: 'reset' })
      },
    }
  }, [state])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) {
    throw new Error('useStore debe usarse dentro de StoreProvider')
  }
  return value
}
