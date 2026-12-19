import { useState } from 'react'
import { Home } from './pages/Home'
import { Inventory } from './pages/Inventory'
import { Recipes } from './pages/Recipes'
import { Reports } from './pages/Reports'
import { SalesHistory } from './pages/SalesHistory'
import { SalesPoint } from './pages/SalesPoint'
import { useStore } from './store'
import type { View } from './types'

const links: Array<{ id: View; label: string }> = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'restaurante', label: 'Restaurante' },
  { id: 'bar', label: 'Bar' },
  { id: 'inventario', label: 'Inventario' },
  { id: 'recetas', label: 'Recetas y costos' },
  { id: 'ventas', label: 'Ventas' },
  { id: 'reportes', label: 'Reportes' },
]

const titles: Record<View, { title: string; subtitle: string }> = {
  inicio: {
    title: 'Ballena Vibes',
    subtitle: 'Ventas, ganancias e inventario del día',
  },
  restaurante: {
    title: 'Restaurante',
    subtitle: 'Registrá cada plato y mirá el costo de la receta',
  },
  bar: {
    title: 'Bar',
    subtitle: 'Cervezas, cócteles y bebidas sin alcohol',
  },
  inventario: {
    title: 'Inventario',
    subtitle: 'Cantidad, valor y reposición de cada ingrediente',
  },
  recetas: {
    title: 'Recetas y costos',
    subtitle: 'Qué lleva cada producto y cuánto deja',
  },
  ventas: {
    title: 'Historial de ventas',
    subtitle: 'Tickets de restaurante y bar',
  },
  reportes: {
    title: 'Reportes',
    subtitle: 'Ganancias y consumo de ingredientes',
  },
}

export default function App() {
  const { resetDemo } = useStore()
  const [view, setView] = useState<View>('inicio')
  const [menuOpen, setMenuOpen] = useState(false)
  const copy = titles[view]

  function open(next: View) {
    setView(next)
    setMenuOpen(false)
  }

  return (
    <div className="app">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 64 64" fill="none">
              <path
                d="M10 38c8-2 14-10 22-10 10 0 14 8 22 10-6 8-16 12-22 12S16 46 10 38Z"
                fill="#E7F3F1"
              />
              <path d="M32 28c2-8 8-14 16-16-2 8-6 12-10 16" fill="#C9A15B" />
              <circle cx="24" cy="36" r="2" fill="#0E4D56" />
            </svg>
          </div>
          <div>
            <strong>Ballena Vibes</strong>
            <span>Restaurante y bar</span>
          </div>
        </div>
        <nav className="nav">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              className={view === link.id ? 'active' : ''}
              onClick={() => open(link.id)}
            >
              {link.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          Los datos se guardan en este navegador.
          <div style={{ marginTop: 10 }}>
            <button type="button" className="ghost" onClick={resetDemo}>
              Restaurar demo
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <button
              type="button"
              className="ghost menu-toggle"
              onClick={() => setMenuOpen((openMenu) => !openMenu)}
            >
              Menú
            </button>
            <h1>{copy.title}</h1>
            <p>{copy.subtitle}</p>
          </div>
        </div>

        {view === 'inicio' ? <Home onOpen={open} /> : null}
        {view === 'restaurante' ? <SalesPoint area="restaurante" /> : null}
        {view === 'bar' ? <SalesPoint area="bar" /> : null}
        {view === 'inventario' ? <Inventory /> : null}
        {view === 'recetas' ? <Recipes /> : null}
        {view === 'ventas' ? <SalesHistory /> : null}
        {view === 'reportes' ? <Reports /> : null}
      </main>
    </div>
  )
}
