import { useState } from 'react'
import { filterSales, sumSales } from '../lib/calc'
import { formatDateTime, formatMoney } from '../lib/format'
import { useStore } from '../store'
import type { Area } from '../types'

export function SalesHistory() {
  const { state, voidSale } = useStore()
  const [area, setArea] = useState<Area | 'todos'>('todos')
  const sales = filterSales(state.sales, area)
  const totals = sumSales(sales)

  return (
    <>
      <div className="kpis">
        <article className="kpi">
          <span>Ventas</span>
          <strong>{formatMoney(totals.total)}</strong>
        </article>
        <article className="kpi">
          <span>Costo</span>
          <strong>{formatMoney(totals.cost)}</strong>
        </article>
        <article className="kpi">
          <span>Ganancia</span>
          <strong>{formatMoney(totals.profit)}</strong>
        </article>
        <article className="kpi">
          <span>Tickets</span>
          <strong>{totals.tickets}</strong>
        </article>
      </div>

      <div className="chips" style={{ marginBottom: 14 }}>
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
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Área</th>
              <th>Productos</th>
              <th>Total</th>
              <th>Ganancia</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale.id}>
                <td>{formatDateTime(sale.createdAt)}</td>
                <td>
                  <span className="badge sea">
                    {sale.area === 'bar' ? 'Bar' : 'Restaurante'}
                  </span>
                </td>
                <td>
                  {sale.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}
                  {sale.note ? <div className="muted">{sale.note}</div> : null}
                </td>
                <td>{formatMoney(sale.total)}</td>
                <td>{formatMoney(sale.profit)}</td>
                <td>
                  <button type="button" className="danger" onClick={() => voidSale(sale.id)}>
                    Anular
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
