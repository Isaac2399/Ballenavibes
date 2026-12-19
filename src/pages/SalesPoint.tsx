import { useMemo, useState } from 'react'
import { ingredientMap, missingStock, recipeCost } from '../lib/calc'
import { formatMoney } from '../lib/format'
import { useStore } from '../store'
import type { Area, CartLine } from '../types'

interface SalesPointProps {
  area: Area
}

export function SalesPoint({ area }: SalesPointProps) {
  const { state, recordSale } = useStore()
  const [category, setCategory] = useState('todos')
  const [cart, setCart] = useState<CartLine[]>([])
  const [note, setNote] = useState('')
  const [message, setMessage] = useState('')

  const products = state.products.filter((product) => product.area === area)
  const categories = ['todos', ...new Set(products.map((product) => product.category))]
  const visible = products.filter(
    (product) => category === 'todos' || product.category === category,
  )
  const ingredients = useMemo(() => ingredientMap(state.ingredients), [state.ingredients])

  const lines = cart.map((line) => {
    const product = products.find((item) => item.id === line.productId)!
    const cost = recipeCost(product, ingredients)
    return { ...line, product, cost }
  })
  const total = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0)
  const cost = lines.reduce((sum, line) => sum + line.cost * line.qty, 0)

  function add(productId: string) {
    setCart((current) => {
      const found = current.find((line) => line.productId === productId)
      if (found) {
        return current.map((line) =>
          line.productId === productId ? { ...line, qty: line.qty + 1 } : line,
        )
      }
      return [...current, { productId, qty: 1 }]
    })
    setMessage('')
  }

  function changeQty(productId: string, delta: number) {
    setCart((current) =>
      current
        .map((line) =>
          line.productId === productId ? { ...line, qty: line.qty + delta } : line,
        )
        .filter((line) => line.qty > 0),
    )
  }

  function checkout() {
    const warnings = lines.flatMap((line) =>
      missingStock(line.product, line.qty, ingredients).map(
        (name) => `${line.product.name}: falta ${name}`,
      ),
    )
    const sale = recordSale(area, cart, note)
    if (!sale) return
    setCart([])
    setNote('')
    setMessage(
      warnings.length
        ? `Venta registrada. Revisá inventario: ${warnings.join(', ')}.`
        : `Venta registrada por ${formatMoney(sale.total)}. Ganancia ${formatMoney(sale.profit)}.`,
    )
  }

  return (
    <div className="pos">
      <section>
        <div className="chips" style={{ marginBottom: 14 }}>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip ${category === item ? 'active' : ''}`}
              onClick={() => setCategory(item)}
            >
              {item === 'todos' ? 'Todos' : item}
            </button>
          ))}
        </div>
        <div className="product-grid">
          {visible.map((product) => {
            const productCost = recipeCost(product, ingredients)
            return (
              <button
                key={product.id}
                type="button"
                className="product-card"
                onClick={() => add(product.id)}
              >
                <strong>{product.name}</strong>
                <span>{product.category}</span>
                <p>{formatMoney(product.price)}</p>
                <small className="muted">Costo {formatMoney(productCost)}</small>
              </button>
            )
          })}
        </div>
      </section>

      <aside className="ticket">
        <div className="section-head">
          <h2>Ticket {area === 'bar' ? 'bar' : 'restaurante'}</h2>
        </div>
        {lines.length === 0 ? (
          <p className="muted">Tocá un producto para agregarlo.</p>
        ) : (
          lines.map((line) => (
            <div className="line" key={line.productId}>
              <div>
                <strong>{line.product.name}</strong>
                <small>
                  {formatMoney(line.product.price)} · ganancia{' '}
                  {formatMoney(line.product.price - line.cost)}
                </small>
              </div>
              <div className="qty">
                <button type="button" onClick={() => changeQty(line.productId, -1)}>
                  −
                </button>
                <span>{line.qty}</span>
                <button type="button" onClick={() => changeQty(line.productId, 1)}>
                  +
                </button>
              </div>
            </div>
          ))
        )}
        <label style={{ marginTop: 12 }}>
          Nota
          <input value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
        <div className="alert">
          <span>Total</span>
          <strong>{formatMoney(total)}</strong>
        </div>
        <div className="alert">
          <span>Costo de ingredientes</span>
          <strong>{formatMoney(cost)}</strong>
        </div>
        <div className="alert">
          <span>Ganancia</span>
          <strong>{formatMoney(total - cost)}</strong>
        </div>
        <button
          type="button"
          className="primary"
          style={{ width: '100%', marginTop: 12 }}
          disabled={cart.length === 0}
          onClick={checkout}
        >
          Registrar venta
        </button>
        {message ? <p className="muted" style={{ marginTop: 10 }}>{message}</p> : null}
      </aside>
    </div>
  )
}
