import { useMemo, useState } from 'react'
import { Modal } from '../components/Modal'
import { inventoryValue, isLowStock } from '../lib/calc'
import { formatMoney, formatQty, uid } from '../lib/format'
import { useStore } from '../store'
import type { Ingredient, Unit } from '../types'

const units: Unit[] = ['kg', 'g', 'L', 'ml', 'unidad', 'manojo']

const emptyIngredient = (): Ingredient => ({
  id: uid('ing'),
  name: '',
  unit: 'kg',
  stock: 0,
  minStock: 0,
  unitCost: 0,
  category: 'Despensa',
})

export function Inventory() {
  const { state, upsertIngredient, deleteIngredient, restock } = useStore()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Ingredient | null>(null)
  const [restocking, setRestocking] = useState<Ingredient | null>(null)
  const [qty, setQty] = useState('1')
  const [cost, setCost] = useState('')

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.ingredients.filter(
      (item) =>
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    )
  }, [query, state.ingredients])

  return (
    <>
      <div className="kpis">
        <article className="kpi">
          <span>Valor del inventario</span>
          <strong>{formatMoney(inventoryValue(state.ingredients))}</strong>
        </article>
        <article className="kpi">
          <span>Ingredientes</span>
          <strong>{state.ingredients.length}</strong>
        </article>
        <article className="kpi">
          <span>Bajo mínimo</span>
          <strong>{state.ingredients.filter(isLowStock).length}</strong>
        </article>
        <article className="kpi">
          <span>Categorías</span>
          <strong>{new Set(state.ingredients.map((item) => item.category)).size}</strong>
        </article>
      </div>

      <div className="toolbar" style={{ marginBottom: 14 }}>
        <input
          placeholder="Buscar arroz, carne, ron..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="button" className="primary" onClick={() => setEditing(emptyIngredient())}>
          Nuevo ingrediente
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ingrediente</th>
              <th>Stock</th>
              <th>Costo unitario</th>
              <th>Valor</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <td>
                  <strong>{item.name}</strong>
                  <div className="muted">{item.category}</div>
                </td>
                <td>{formatQty(item.stock, item.unit)}</td>
                <td>
                  {formatMoney(item.unitCost)} / {item.unit}
                </td>
                <td>{formatMoney(item.stock * item.unitCost)}</td>
                <td>
                  <span className={`badge ${isLowStock(item) ? 'warn' : 'ok'}`}>
                    {isLowStock(item) ? 'Bajo' : 'OK'}
                  </span>
                </td>
                <td>
                  <div className="actions">
                    <button
                      type="button"
                      className="ghost"
                      onClick={() => {
                        setRestocking(item)
                        setQty('1')
                        setCost(String(item.unitCost))
                      }}
                    >
                      Reponer
                    </button>
                    <button type="button" className="ghost" onClick={() => setEditing(item)}>
                      Editar
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => deleteIngredient(item.id)}
                    >
                      Borrar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing ? (
        <Modal
          title={state.ingredients.some((item) => item.id === editing.id) ? 'Editar ingrediente' : 'Nuevo ingrediente'}
          onClose={() => setEditing(null)}
        >
          <div className="form-grid">
            <label>
              Nombre
              <input
                value={editing.name}
                onChange={(event) => setEditing({ ...editing, name: event.target.value })}
              />
            </label>
            <label>
              Categoría
              <input
                value={editing.category}
                onChange={(event) => setEditing({ ...editing, category: event.target.value })}
              />
            </label>
            <label>
              Unidad
              <select
                value={editing.unit}
                onChange={(event) =>
                  setEditing({ ...editing, unit: event.target.value as Unit })
                }
              >
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Stock
              <input
                type="number"
                value={editing.stock}
                onChange={(event) =>
                  setEditing({ ...editing, stock: Number(event.target.value) })
                }
              />
            </label>
            <label>
              Mínimo
              <input
                type="number"
                value={editing.minStock}
                onChange={(event) =>
                  setEditing({ ...editing, minStock: Number(event.target.value) })
                }
              />
            </label>
            <label>
              Costo por unidad
              <input
                type="number"
                value={editing.unitCost}
                onChange={(event) =>
                  setEditing({ ...editing, unitCost: Number(event.target.value) })
                }
              />
            </label>
          </div>
          <div className="actions" style={{ marginTop: 16 }}>
            <button
              type="button"
              className="primary"
              onClick={() => {
                if (!editing.name.trim()) return
                upsertIngredient(editing)
                setEditing(null)
              }}
            >
              Guardar
            </button>
          </div>
        </Modal>
      ) : null}

      {restocking ? (
        <Modal title={`Reponer ${restocking.name}`} onClose={() => setRestocking(null)}>
          <div className="form-grid">
            <label>
              Cantidad ({restocking.unit})
              <input value={qty} onChange={(event) => setQty(event.target.value)} />
            </label>
            <label>
              Nuevo costo unitario
              <input value={cost} onChange={(event) => setCost(event.target.value)} />
            </label>
          </div>
          <div className="actions" style={{ marginTop: 16 }}>
            <button
              type="button"
              className="primary"
              onClick={() => {
                restock(restocking.id, Number(qty) || 0, Number(cost) || restocking.unitCost)
                setRestocking(null)
              }}
            >
              Confirmar reposición
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  )
}
