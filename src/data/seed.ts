import type { AppState, Ingredient, Product, Sale, SaleItem } from '../types'
import { ingredientMap, recipeCost } from '../lib/calc'

const ingredients: Ingredient[] = [
  { id: 'arroz', name: 'Arroz', unit: 'kg', stock: 22, minStock: 5, unitCost: 900, category: 'Granos' },
  { id: 'frijoles', name: 'Frijoles', unit: 'kg', stock: 11, minStock: 3, unitCost: 1400, category: 'Granos' },
  { id: 'carne', name: 'Carne de res', unit: 'kg', stock: 7.5, minStock: 2, unitCost: 4800, category: 'Proteínas' },
  { id: 'pollo', name: 'Pollo', unit: 'kg', stock: 9, minStock: 2, unitCost: 2900, category: 'Proteínas' },
  { id: 'pescado', name: 'Pescado fresco', unit: 'kg', stock: 5.2, minStock: 1.5, unitCost: 5400, category: 'Mariscos' },
  { id: 'camaron', name: 'Camarones', unit: 'kg', stock: 2.4, minStock: 0.8, unitCost: 8900, category: 'Mariscos' },
  { id: 'platano-maduro', name: 'Plátano maduro', unit: 'unidad', stock: 36, minStock: 10, unitCost: 160, category: 'Verduras' },
  { id: 'platano-verde', name: 'Plátano verde', unit: 'unidad', stock: 28, minStock: 8, unitCost: 130, category: 'Verduras' },
  { id: 'huevo', name: 'Huevos', unit: 'unidad', stock: 54, minStock: 12, unitCost: 85, category: 'Lácteos' },
  { id: 'tortilla', name: 'Tortillas', unit: 'unidad', stock: 40, minStock: 12, unitCost: 55, category: 'Granos' },
  { id: 'repollo', name: 'Repollo', unit: 'kg', stock: 3.6, minStock: 1, unitCost: 750, category: 'Verduras' },
  { id: 'tomate', name: 'Tomate', unit: 'kg', stock: 4.1, minStock: 1, unitCost: 950, category: 'Verduras' },
  { id: 'cebolla', name: 'Cebolla', unit: 'kg', stock: 3.8, minStock: 1, unitCost: 720, category: 'Verduras' },
  { id: 'limon', name: 'Limón', unit: 'unidad', stock: 70, minStock: 18, unitCost: 45, category: 'Verduras' },
  { id: 'cilantro', name: 'Cilantro', unit: 'manojo', stock: 12, minStock: 4, unitCost: 220, category: 'Verduras' },
  { id: 'aceite', name: 'Aceite', unit: 'L', stock: 7, minStock: 2, unitCost: 1850, category: 'Despensa' },
  { id: 'queso', name: 'Queso', unit: 'kg', stock: 2.6, minStock: 0.6, unitCost: 4300, category: 'Lácteos' },
  { id: 'coco', name: 'Leche de coco', unit: 'L', stock: 3.5, minStock: 1, unitCost: 1650, category: 'Despensa' },
  { id: 'papa', name: 'Papa', unit: 'kg', stock: 5.5, minStock: 1.5, unitCost: 680, category: 'Verduras' },
  { id: 'chile', name: 'Chile dulce', unit: 'kg', stock: 1.4, minStock: 0.4, unitCost: 1800, category: 'Verduras' },
  { id: 'chicharron', name: 'Chicharrón', unit: 'kg', stock: 1.8, minStock: 0.5, unitCost: 6200, category: 'Proteínas' },
  { id: 'imperial', name: 'Cerveza Imperial', unit: 'unidad', stock: 42, minStock: 12, unitCost: 680, category: 'Bar' },
  { id: 'pilsen', name: 'Cerveza Pilsen', unit: 'unidad', stock: 30, minStock: 12, unitCost: 680, category: 'Bar' },
  { id: 'ron', name: 'Ron', unit: 'ml', stock: 2800, minStock: 700, unitCost: 9, category: 'Bar' },
  { id: 'tequila', name: 'Tequila', unit: 'ml', stock: 1400, minStock: 350, unitCost: 14, category: 'Bar' },
  { id: 'vodka', name: 'Vodka', unit: 'ml', stock: 1200, minStock: 350, unitCost: 11, category: 'Bar' },
  { id: 'menta', name: 'Menta', unit: 'manojo', stock: 6, minStock: 2, unitCost: 320, category: 'Bar' },
  { id: 'pina', name: 'Piña', unit: 'unidad', stock: 8, minStock: 3, unitCost: 850, category: 'Bar' },
  { id: 'azucar', name: 'Azúcar', unit: 'kg', stock: 2.8, minStock: 0.5, unitCost: 720, category: 'Despensa' },
  { id: 'agua', name: 'Agua embotellada', unit: 'unidad', stock: 40, minStock: 12, unitCost: 260, category: 'Bar' },
  { id: 'gaseosa', name: 'Gaseosa', unit: 'unidad', stock: 28, minStock: 10, unitCost: 420, category: 'Bar' },
  { id: 'hielo', name: 'Hielo', unit: 'kg', stock: 16, minStock: 4, unitCost: 180, category: 'Bar' },
  { id: 'triple-sec', name: 'Triple sec', unit: 'ml', stock: 900, minStock: 250, unitCost: 10, category: 'Bar' },
]

const products: Product[] = [
  {
    id: 'casada-carne',
    name: 'Casada con carne',
    area: 'restaurante',
    category: 'Casados',
    price: 4800,
    recipe: [
      { ingredientId: 'arroz', quantity: 0.2 },
      { ingredientId: 'frijoles', quantity: 0.15 },
      { ingredientId: 'carne', quantity: 0.18 },
      { ingredientId: 'platano-maduro', quantity: 1 },
      { ingredientId: 'huevo', quantity: 1 },
      { ingredientId: 'repollo', quantity: 0.05 },
      { ingredientId: 'tomate', quantity: 0.04 },
      { ingredientId: 'aceite', quantity: 0.02 },
    ],
  },
  {
    id: 'casada-pollo',
    name: 'Casada con pollo',
    area: 'restaurante',
    category: 'Casados',
    price: 4300,
    recipe: [
      { ingredientId: 'arroz', quantity: 0.2 },
      { ingredientId: 'frijoles', quantity: 0.15 },
      { ingredientId: 'pollo', quantity: 0.2 },
      { ingredientId: 'platano-maduro', quantity: 1 },
      { ingredientId: 'huevo', quantity: 1 },
      { ingredientId: 'repollo', quantity: 0.05 },
      { ingredientId: 'tomate', quantity: 0.04 },
      { ingredientId: 'aceite', quantity: 0.02 },
    ],
  },
  {
    id: 'casada-pescado',
    name: 'Casada con pescado',
    area: 'restaurante',
    category: 'Casados',
    price: 5200,
    recipe: [
      { ingredientId: 'arroz', quantity: 0.2 },
      { ingredientId: 'frijoles', quantity: 0.15 },
      { ingredientId: 'pescado', quantity: 0.2 },
      { ingredientId: 'platano-maduro', quantity: 1 },
      { ingredientId: 'repollo', quantity: 0.05 },
      { ingredientId: 'tomate', quantity: 0.04 },
      { ingredientId: 'limon', quantity: 1 },
      { ingredientId: 'aceite', quantity: 0.025 },
    ],
  },
  {
    id: 'gallo-pinto',
    name: 'Gallo pinto',
    area: 'restaurante',
    category: 'Desayunos',
    price: 2800,
    recipe: [
      { ingredientId: 'arroz', quantity: 0.18 },
      { ingredientId: 'frijoles', quantity: 0.12 },
      { ingredientId: 'huevo', quantity: 2 },
      { ingredientId: 'tortilla', quantity: 2 },
      { ingredientId: 'queso', quantity: 0.04 },
      { ingredientId: 'aceite', quantity: 0.015 },
    ],
  },
  {
    id: 'ceviche',
    name: 'Ceviche de pescado',
    area: 'restaurante',
    category: 'Mariscos',
    price: 4500,
    recipe: [
      { ingredientId: 'pescado', quantity: 0.18 },
      { ingredientId: 'limon', quantity: 4 },
      { ingredientId: 'cebolla', quantity: 0.05 },
      { ingredientId: 'chile', quantity: 0.03 },
      { ingredientId: 'cilantro', quantity: 0.25 },
      { ingredientId: 'tortilla', quantity: 4 },
    ],
  },
  {
    id: 'arroz-mariscos',
    name: 'Arroz con mariscos',
    area: 'restaurante',
    category: 'Mariscos',
    price: 6900,
    recipe: [
      { ingredientId: 'arroz', quantity: 0.22 },
      { ingredientId: 'camaron', quantity: 0.12 },
      { ingredientId: 'pescado', quantity: 0.1 },
      { ingredientId: 'coco', quantity: 0.12 },
      { ingredientId: 'chile', quantity: 0.04 },
      { ingredientId: 'cebolla', quantity: 0.04 },
      { ingredientId: 'aceite', quantity: 0.02 },
    ],
  },
  {
    id: 'patacones',
    name: 'Patacones con guacamole',
    area: 'restaurante',
    category: 'Entradas',
    price: 3200,
    recipe: [
      { ingredientId: 'platano-verde', quantity: 2 },
      { ingredientId: 'aceite', quantity: 0.04 },
      { ingredientId: 'tomate', quantity: 0.05 },
      { ingredientId: 'cebolla', quantity: 0.03 },
      { ingredientId: 'limon', quantity: 1 },
      { ingredientId: 'cilantro', quantity: 0.15 },
    ],
  },
  {
    id: 'filete-pescado',
    name: 'Filete de pescado',
    area: 'restaurante',
    category: 'Mariscos',
    price: 6400,
    recipe: [
      { ingredientId: 'pescado', quantity: 0.25 },
      { ingredientId: 'arroz', quantity: 0.18 },
      { ingredientId: 'papa', quantity: 0.15 },
      { ingredientId: 'limon', quantity: 1 },
      { ingredientId: 'aceite', quantity: 0.02 },
    ],
  },
  {
    id: 'chifrijo',
    name: 'Chifrijo',
    area: 'restaurante',
    category: 'Entradas',
    price: 3900,
    recipe: [
      { ingredientId: 'arroz', quantity: 0.12 },
      { ingredientId: 'frijoles', quantity: 0.1 },
      { ingredientId: 'chicharron', quantity: 0.1 },
      { ingredientId: 'tomate', quantity: 0.05 },
      { ingredientId: 'cebolla', quantity: 0.03 },
      { ingredientId: 'cilantro', quantity: 0.15 },
      { ingredientId: 'tortilla', quantity: 3 },
    ],
  },
  {
    id: 'imperial',
    name: 'Imperial',
    area: 'bar',
    category: 'Cervezas',
    price: 1500,
    recipe: [{ ingredientId: 'imperial', quantity: 1 }],
  },
  {
    id: 'pilsen',
    name: 'Pilsen',
    area: 'bar',
    category: 'Cervezas',
    price: 1500,
    recipe: [{ ingredientId: 'pilsen', quantity: 1 }],
  },
  {
    id: 'mojito',
    name: 'Mojito',
    area: 'bar',
    category: 'Cócteles',
    price: 3800,
    recipe: [
      { ingredientId: 'ron', quantity: 60 },
      { ingredientId: 'menta', quantity: 0.2 },
      { ingredientId: 'limon', quantity: 2 },
      { ingredientId: 'azucar', quantity: 0.015 },
      { ingredientId: 'hielo', quantity: 0.15 },
    ],
  },
  {
    id: 'pina-colada',
    name: 'Piña colada',
    area: 'bar',
    category: 'Cócteles',
    price: 4200,
    recipe: [
      { ingredientId: 'ron', quantity: 60 },
      { ingredientId: 'pina', quantity: 0.35 },
      { ingredientId: 'coco', quantity: 0.08 },
      { ingredientId: 'hielo', quantity: 0.18 },
    ],
  },
  {
    id: 'cuba-libre',
    name: 'Cuba libre',
    area: 'bar',
    category: 'Cócteles',
    price: 3200,
    recipe: [
      { ingredientId: 'ron', quantity: 60 },
      { ingredientId: 'gaseosa', quantity: 1 },
      { ingredientId: 'limon', quantity: 1 },
      { ingredientId: 'hielo', quantity: 0.12 },
    ],
  },
  {
    id: 'margarita',
    name: 'Margarita',
    area: 'bar',
    category: 'Cócteles',
    price: 4000,
    recipe: [
      { ingredientId: 'tequila', quantity: 50 },
      { ingredientId: 'triple-sec', quantity: 25 },
      { ingredientId: 'limon', quantity: 2 },
      { ingredientId: 'hielo', quantity: 0.15 },
    ],
  },
  {
    id: 'agua',
    name: 'Agua',
    area: 'bar',
    category: 'Sin alcohol',
    price: 800,
    recipe: [{ ingredientId: 'agua', quantity: 1 }],
  },
  {
    id: 'gaseosa',
    name: 'Gaseosa',
    area: 'bar',
    category: 'Sin alcohol',
    price: 1000,
    recipe: [{ ingredientId: 'gaseosa', quantity: 1 }],
  },
]

function atDay(daysAgo: number, hour: number, minute: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

function makeSale(
  id: string,
  createdAt: string,
  area: Sale['area'],
  lines: Array<[string, number]>,
  catalog: Product[],
  costs: Map<string, number>,
): Sale {
  const items: SaleItem[] = lines.map(([productId, qty]) => {
    const product = catalog.find((item) => item.id === productId)
    if (!product) {
      throw new Error(`Producto no encontrado: ${productId}`)
    }
    return {
      productId,
      name: product.name,
      qty,
      unitPrice: product.price,
      unitCost: costs.get(productId) ?? 0,
    }
  })
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0)
  const cost = items.reduce((sum, item) => sum + item.unitCost * item.qty, 0)
  return {
    id,
    createdAt,
    area,
    items,
    total,
    cost,
    profit: total - cost,
    note: '',
  }
}

export function createSeedState(): AppState {
  const costs = new Map(
    products.map((product) => [product.id, recipeCost(product, ingredientMap(ingredients))]),
  )

  const sales: Sale[] = [
    makeSale('s1', atDay(6, 12, 10), 'restaurante', [['casada-carne', 3], ['casada-pollo', 2], ['patacones', 2]], products, costs),
    makeSale('s2', atDay(6, 13, 40), 'bar', [['imperial', 6], ['mojito', 2]], products, costs),
    makeSale('s3', atDay(5, 12, 25), 'restaurante', [['ceviche', 2], ['patacones', 2], ['casada-pescado', 2]], products, costs),
    makeSale('s4', atDay(5, 19, 5), 'bar', [['pina-colada', 3], ['pilsen', 4], ['gaseosa', 2]], products, costs),
    makeSale('s5', atDay(4, 8, 15), 'restaurante', [['gallo-pinto', 4], ['patacones', 1]], products, costs),
    makeSale('s6', atDay(4, 13, 0), 'restaurante', [['arroz-mariscos', 2], ['filete-pescado', 2], ['casada-carne', 1]], products, costs),
    makeSale('s7', atDay(4, 20, 30), 'bar', [['margarita', 2], ['cuba-libre', 3], ['imperial', 5]], products, costs),
    makeSale('s8', atDay(3, 12, 45), 'restaurante', [['casada-pollo', 3], ['chifrijo', 2], ['patacones', 1]], products, costs),
    makeSale('s9', atDay(3, 18, 20), 'bar', [['mojito', 4], ['imperial', 4]], products, costs),
    makeSale('s10', atDay(2, 12, 5), 'restaurante', [['casada-carne', 4], ['casada-pescado', 1], ['ceviche', 1]], products, costs),
    makeSale('s11', atDay(2, 19, 50), 'bar', [['pina-colada', 2], ['pilsen', 6], ['agua', 2]], products, costs),
    makeSale('s12', atDay(1, 8, 40), 'restaurante', [['gallo-pinto', 3], ['chifrijo', 1]], products, costs),
    makeSale('s13', atDay(1, 13, 15), 'restaurante', [['filete-pescado', 2], ['arroz-mariscos', 1], ['casada-pollo', 2]], products, costs),
    makeSale('s14', atDay(1, 21, 0), 'bar', [['cuba-libre', 2], ['margarita', 2], ['imperial', 3]], products, costs),
    makeSale('s15', atDay(0, 12, 20), 'restaurante', [['casada-carne', 2], ['casada-pollo', 1], ['patacones', 1]], products, costs),
    makeSale('s16', atDay(0, 13, 5), 'bar', [['imperial', 4], ['mojito', 1], ['agua', 2]], products, costs),
  ]

  return {
    ingredients: ingredients.map((item) => ({ ...item })),
    products: products.map((item) => ({ ...item, recipe: item.recipe.map((line) => ({ ...line })) })),
    sales,
  }
}
