import { useMemo, useState } from 'react'
import { Modal } from '../components/Modal'
import { ingredientMap, productMargin, recipeCost } from '../lib/calc'
import { formatMoney, formatQty, uid } from '../lib/format'
import { useStore } from '../store'
import type { Area, Product, RecipeLine } from '../types'

const emptyProduct = (area: Area): Product => ({
  id: uid('prod'),
  name: '',
  area,
  category: area === 'bar' ? 'Cócteles' : 'Casados',
  price: 0,
  recipe: [],
})

export function Recipes() {
  const { state, upsertProduct, deleteProduct } = useStore()
  const [area, setArea] = useState<Area | 'todos'>('todos')
  const [selectedId, setSelectedId] = useState(state.products[0]?.id ?? '')
  const [editing, setEditing] = useState<Product | null>(null)

  const ingredients = useMemo(() => ingredientMap(state.ingredients), [state.ingredients])
  const products = state.products.filter(
    (product) => area === 'todos' || product.area === area,
  )
  const selected = products.find((product) => product.id === selectedId) ?? products[0]
  const cost = selected ? recipeCost(selected, ingredients) : 0

  function updateRecipe(recipe: RecipeLine[]) {
    if (!editing) return
    setEditing({ ...editing, recipe })
  }

  return (
    <>
      <div className="toolbar" style={{ marginBottom: 14 }}>
        {(['todos', 'restaurante', 'bar'] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={`chip ${area === item ? 'active' : ''}`}
            onClick={() => setArea(item)}
          >
            {item === 'todos' ? 'Todos' : item === 'bar' ? 'Bar' : 'Restaurante'}
          </button>
        ))}
        <button
          type="button"
          className="primary"
          onClick={() => setEditing(emptyProduct(area === 'bar' ? 'bar' : 'restaurante'))}
        >
          Nuevo producto
        </button>
      </div>

      <div className="grid-2">
        <section className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Precio</th>
                <th>Costo</th>
                <th>Ganancia</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const productCost = recipeCost(product, ingredients)
                return (
                  <tr
                    key={product.id}
                    onClick={() => setSelectedId(product.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      <strong>{product.name}</strong>
                      <div className="muted">
                        {product.area} · {product.category}
                      </div>
                    </td>
                    <td>{formatMoney(product.price)}</td>
                    <td>{formatMoney(productCost)}</td>
                    <td>{formatMoney(product.price - productCost)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        <section className="card">
          {selected ? (
            <>
              <div className="section-head">
                <div>
                  <h2>{selected.name}</h2>
                  <p className="muted">
                    Margen {productMargin(selected, cost).toFixed(0)}%
                  </p>
                </div>
                <div className="actions">
                  <button type="button" className="ghost" onClick={() => setEditing(selected)}>
                    Editar receta
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => deleteProduct(selected.id)}
                  >
                    Borrar
                  </button>
                </div>
              </div>
              {selected.recipe.length === 0 ? (
                <p className="muted">Este producto todavía no tiene ingredientes.</p>
              ) : (
                selected.recipe.map((line) => {
                  const ingredient = ingredients.get(line.ingredientId)
                  if (!ingredient) return null
                  return (
                    <div className="alert" key={line.ingredientId}>
                      <span>
                        {ingredient.name} · {formatQty(line.quantity, ingredient.unit)}
                      </span>
                      <strong>{formatMoney(ingredient.unitCost * line.quantity)}</strong>
                    </div>
                  )
                })
              )}
              <div className="alert">
                <span>Costo de la receta</span>
                <strong>{formatMoney(cost)}</strong>
              </div>
              <div className="alert">
                <span>Precio de venta</span>
                <strong>{formatMoney(selected.price)}</strong>
              </div>
              <div className="alert">
                <span>Ganancia por plato</span>
                <strong>{formatMoney(selected.price - cost)}</strong>
              </div>
            </>
          ) : (
            <p className="empty">No hay productos en esta área.</p>
          )}
        </section>
      </div>

      {editing ? (
        <Modal title="Producto y receta" onClose={() => setEditing(null)}>
          <div className="form-grid">
            <label>
              Nombre
              <input
                value={editing.name}
                onChange={(event) => setEditing({ ...editing, name: event.target.value })}
              />
            </label>
            <label>
              Precio
              <input
                type="number"
                value={editing.price}
                onChange={(event) =>
                  setEditing({ ...editing, price: Number(event.target.value) })
                }
              />
            </label>
            <label>
              Área
              <select
                value={editing.area}
                onChange={(event) =>
                  setEditing({ ...editing, area: event.target.value as Area })
                }
              >
                <option value="restaurante">Restaurante</option>
                <option value="bar">Bar</option>
              </select>
            </label>
            <label>
              Categoría
              <input
                value={editing.category}
                onChange={(event) =>
                  setEditing({ ...editing, category: event.target.value })
                }
              />
            </label>
          </div>

          <h3 style={{ margin: '18px 0 10px' }}>Ingredientes de la receta</h3>
          {editing.recipe.map((line, index) => (
            <div className="recipe-line" key={`${line.ingredientId}-${index}`}>
              <select
                value={line.ingredientId}
                onChange={(event) => {
                  const recipe = [...editing.recipe]
                  recipe[index] = { ...line, ingredientId: event.target.value }
                  updateRecipe(recipe)
                }}
              >
                {state.ingredients.map((ingredient) => (
                  <option key={ingredient.id} value={ingredient.id}>
                    {ingredient.name} ({ingredient.unit})
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                value={line.quantity}
                onChange={(event) => {
                  const recipe = [...editing.recipe]
                  recipe[index] = { ...line, quantity: Number(event.target.value) }
                  updateRecipe(recipe)
                }}
              />
              <button
                type="button"
                className="danger"
                onClick={() =>
                  updateRecipe(editing.recipe.filter((_, itemIndex) => itemIndex !== index))
                }
              >
                Quitar
              </button>
            </div>
          ))}
          <button
            type="button"
            className="ghost"
            onClick={() =>
              updateRecipe([
                ...editing.recipe,
                {
                  ingredientId: state.ingredients[0]?.id ?? '',
                  quantity: 1,
                },
              ])
            }
          >
            Agregar ingrediente
          </button>
          <div className="actions" style={{ marginTop: 16 }}>
            <button
              type="button"
              className="primary"
              onClick={() => {
                if (!editing.name.trim()) return
                upsertProduct(editing)
                setSelectedId(editing.id)
                setEditing(null)
              }}
            >
              Guardar producto
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  )
}
