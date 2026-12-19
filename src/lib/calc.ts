import type { Area, Ingredient, Product, Sale } from '../types'
import { isoDay, todayKey } from './format'

export function ingredientMap(ingredients: Ingredient[]): Map<string, Ingredient> {
  return new Map(ingredients.map((item) => [item.id, item]))
}

export function recipeCost(
  product: Product,
  ingredients: Map<string, Ingredient>,
): number {
  return product.recipe.reduce((sum, line) => {
    const ingredient = ingredients.get(line.ingredientId)
    if (!ingredient) return sum
    return sum + ingredient.unitCost * line.quantity
  }, 0)
}

export function productMargin(product: Product, cost: number): number {
  if (product.price <= 0) return 0
  return ((product.price - cost) / product.price) * 100
}

export function inventoryValue(ingredients: Ingredient[]): number {
  return ingredients.reduce((sum, item) => sum + item.stock * item.unitCost, 0)
}

export function isLowStock(item: Ingredient): boolean {
  return item.stock <= item.minStock
}

export function salesOnDay(sales: Sale[], day = todayKey()): Sale[] {
  return sales.filter((sale) => isoDay(sale.createdAt) === day)
}

export function filterSales(
  sales: Sale[],
  area: Area | 'todos',
  from?: string,
  to?: string,
): Sale[] {
  return sales
    .filter((sale) => {
      if (area !== 'todos' && sale.area !== area) return false
      const day = isoDay(sale.createdAt)
      if (from && day < from) return false
      if (to && day > to) return false
      return true
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function sumSales(sales: Sale[]): {
  total: number
  cost: number
  profit: number
  tickets: number
} {
  return sales.reduce(
    (acc, sale) => ({
      total: acc.total + sale.total,
      cost: acc.cost + sale.cost,
      profit: acc.profit + sale.profit,
      tickets: acc.tickets + 1,
    }),
    { total: 0, cost: 0, profit: 0, tickets: 0 },
  )
}

export function topProducts(sales: Sale[], limit = 6) {
  const map = new Map<
    string,
    { name: string; qty: number; total: number; profit: number }
  >()
  for (const sale of sales) {
    for (const item of sale.items) {
      const current = map.get(item.productId) ?? {
        name: item.name,
        qty: 0,
        total: 0,
        profit: 0,
      }
      current.qty += item.qty
      current.total += item.unitPrice * item.qty
      current.profit += (item.unitPrice - item.unitCost) * item.qty
      map.set(item.productId, current)
    }
  }
  return [...map.values()].sort((a, b) => b.total - a.total).slice(0, limit)
}

export function lastDays(count: number): string[] {
  const days: string[] = []
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    days.push(todayKey(date))
  }
  return days
}

export function missingStock(
  product: Product,
  qty: number,
  ingredients: Map<string, Ingredient>,
): string[] {
  const missing: string[] = []
  for (const line of product.recipe) {
    const ingredient = ingredients.get(line.ingredientId)
    if (!ingredient) {
      missing.push('ingrediente eliminado')
      continue
    }
    if (ingredient.stock < line.quantity * qty) {
      missing.push(ingredient.name)
    }
  }
  return missing
}

export function applyRecipe(
  ingredients: Ingredient[],
  product: Product,
  qty: number,
  direction: 1 | -1,
): Ingredient[] {
  const next = ingredients.map((item) => ({ ...item }))
  const map = new Map(next.map((item) => [item.id, item]))
  for (const line of product.recipe) {
    const ingredient = map.get(line.ingredientId)
    if (!ingredient) continue
    ingredient.stock = Math.max(
      0,
      ingredient.stock + direction * line.quantity * qty,
    )
  }
  return next
}
