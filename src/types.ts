export type Area = 'restaurante' | 'bar'

export type Unit = 'kg' | 'g' | 'L' | 'ml' | 'unidad' | 'manojo'

export type View =
  | 'inicio'
  | 'restaurante'
  | 'bar'
  | 'inventario'
  | 'recetas'
  | 'ventas'
  | 'reportes'

export interface Ingredient {
  id: string
  name: string
  unit: Unit
  stock: number
  minStock: number
  unitCost: number
  category: string
}

export interface RecipeLine {
  ingredientId: string
  quantity: number
}

export interface Product {
  id: string
  name: string
  area: Area
  category: string
  price: number
  recipe: RecipeLine[]
}

export interface SaleItem {
  productId: string
  name: string
  qty: number
  unitPrice: number
  unitCost: number
}

export interface Sale {
  id: string
  createdAt: string
  area: Area
  items: SaleItem[]
  total: number
  cost: number
  profit: number
  note: string
}

export interface AppState {
  ingredients: Ingredient[]
  products: Product[]
  sales: Sale[]
}

export interface CartLine {
  productId: string
  qty: number
}
