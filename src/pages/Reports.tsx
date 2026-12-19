import { useMemo, useState } from 'react'
import { filterSales, lastDays, sumSales, topProducts } from '../lib/calc'
import { formatMoney, formatQty, isoDay, todayKey } from '../lib/format'
import { useStore } from '../store'
import type { Area } from '../types'

export function Reports() {
  const { state } = useStore()
  const [area, setArea] = useState<Area | 'todos'>('todos')
  const days = lastDays(7)
  const from = days[0]
  const to = todayKey()
  const sales = filterSales(state.sales, area, from, to)
  const totals = sumSales(sales)
  const top = topProducts(sales, 50)
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 8)

  const consumption = useMemo(() => {
    const map = new Map<string, number>()
    for (const sale of sales) {
      for (const item of sale.items) {
        const product = state.products.find((entry) => entry.id === item.productId)
        if (!product) continue
        for (const line of product.recipe) {
          map.set(
            line.ingredientId,
            (map.get(line.ingredientId) ?? 0) + line.quantity * item.qty,
          )
        }
      }
    }
    return [...map.entries()]
      .map(([id, quantity]) => {
        const ingredient = state.ingredients.find((item) => item.id === id)
        return {
          id,
          name: ingredient?.name ?? id,
          unit: ingredient?.unit,
          quantity,
          value: (ingredient?.unitCost ?? 0) * quantity,
        }
      })
      .sort((a, b) => b.value - a.value)
  }, [sales, state.ingredients, state.products])

  const week = days.map((day) => ({
    day,
    ...sumSales(sales.filter((sale) => isoDay(sale.createdAt) === day)),
  }))
  const max = Math.max(...week.map((item) => item.profit), 1)

  return (
    <>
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

      <div className="kpis">
        <article className="kpi">
          <span>Ventas 7 días</span>
          <strong>{formatMoney(totals.total)}</strong>
        </article>
        <article className="kpi">
          <span>Costo de recetas</span>
          <strong>{formatMoney(totals.cost)}</strong>
        </article>
        <article className="kpi">
          <span>Ganancia</span>
          <strong>{formatMoney(totals.profit)}</strong>
        </article>
        <article className="kpi">
          <span>Margen</span>
          <strong>
            {totals.total ? `${Math.round((totals.profit / totals.total) * 100)}%` : '0%'}
          </strong>
        </article>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="section-head">
            <h2>Ganancia diaria</h2>
          </div>
          <div className="bars">
            {week.map((item) => (
              <div className="bar-row" key={item.day}>
                <span>{item.day.slice(5)}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.max(0, (item.profit / max) * 100)}%` }}
                  />
                </div>
                <strong>{formatMoney(item.profit)}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2>Productos que más dejan</h2>
          </div>
          {top.map((item) => (
            <div className="alert" key={item.name}>
              <span>
                {item.name} · {item.qty} uds
              </span>
              <strong>{formatMoney(item.profit)}</strong>
            </div>
          ))}
        </section>
      </div>

      <section className="card" style={{ marginTop: 16 }}>
        <div className="section-head">
          <h2>Consumo de ingredientes</h2>
          <p className="muted">Lo que salió de cocina y barra en 7 días</p>
        </div>
        <div className="table-wrap" style={{ boxShadow: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>Ingrediente</th>
                <th>Cantidad usada</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {consumption.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{formatQty(item.quantity, item.unit)}</td>
                  <td>{formatMoney(item.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
