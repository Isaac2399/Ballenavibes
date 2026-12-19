import { isLowStock, lastDays, salesOnDay, sumSales, topProducts } from '../lib/calc'
import { formatMoney, formatQty, isoDay } from '../lib/format'
import { useStore } from '../store'
import type { View } from '../types'

interface HomeProps {
  onOpen: (view: View) => void
}

export function Home({ onOpen }: HomeProps) {
  const { state } = useStore()
  const today = salesOnDay(state.sales)
  const todayRestaurant = sumSales(today.filter((sale) => sale.area === 'restaurante'))
  const todayBar = sumSales(today.filter((sale) => sale.area === 'bar'))
  const totals = sumSales(today)
  const low = state.ingredients.filter(isLowStock)
  const top = topProducts(today, 5)
  const week = lastDays(7).map((day) => {
    const sales = state.sales.filter((sale) => isoDay(sale.createdAt) === day)
    return { day, ...sumSales(sales) }
  })
  const max = Math.max(...week.map((item) => item.total), 1)

  return (
    <>
      <div className="kpis">
        <article className="kpi">
          <span>Ventas de hoy</span>
          <strong>{formatMoney(totals.total)}</strong>
          <small>{totals.tickets} tickets</small>
        </article>
        <article className="kpi">
          <span>Ganancia de hoy</span>
          <strong>{formatMoney(totals.profit)}</strong>
          <small>Costo {formatMoney(totals.cost)}</small>
        </article>
        <article className="kpi">
          <span>Restaurante</span>
          <strong>{formatMoney(todayRestaurant.total)}</strong>
          <small>Ganancia {formatMoney(todayRestaurant.profit)}</small>
        </article>
        <article className="kpi">
          <span>Bar</span>
          <strong>{formatMoney(todayBar.total)}</strong>
          <small>Ganancia {formatMoney(todayBar.profit)}</small>
        </article>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="section-head">
            <h2>Ventas de la semana</h2>
            <button type="button" className="ghost" onClick={() => onOpen('reportes')}>
              Ver reportes
            </button>
          </div>
          <div className="bars">
            {week.map((item) => (
              <div className="bar-row" key={item.day}>
                <span>{item.day.slice(5)}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(item.total / max) * 100}%` }} />
                </div>
                <strong>{formatMoney(item.total)}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2>Inventario bajo</h2>
            <button type="button" className="ghost" onClick={() => onOpen('inventario')}>
              Reponer
            </button>
          </div>
          {low.length === 0 ? (
            <p className="muted">Todo el inventario está por encima del mínimo.</p>
          ) : (
            low.map((item) => (
              <div className="alert" key={item.id}>
                <span>{item.name}</span>
                <strong>
                  {formatQty(item.stock, item.unit)} / mín. {formatQty(item.minStock, item.unit)}
                </strong>
              </div>
            ))
          )}
        </section>
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <section className="card">
          <div className="section-head">
            <h2>Más vendidos hoy</h2>
          </div>
          {top.length === 0 ? (
            <p className="muted">Todavía no hay ventas hoy.</p>
          ) : (
            top.map((item) => (
              <div className="alert" key={item.name}>
                <span>
                  {item.name} · {item.qty} uds
                </span>
                <strong>{formatMoney(item.total)}</strong>
              </div>
            ))
          )}
        </section>
        <section className="card">
          <div className="section-head">
            <h2>Atajos</h2>
          </div>
          <div className="actions">
            <button type="button" className="primary" onClick={() => onOpen('restaurante')}>
              Vender en restaurante
            </button>
            <button type="button" className="primary" onClick={() => onOpen('bar')}>
              Vender en bar
            </button>
            <button type="button" className="ghost" onClick={() => onOpen('recetas')}>
              Ver recetas y costos
            </button>
          </div>
        </section>
      </div>
    </>
  )
}
