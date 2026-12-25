import { Home, Dumbbell, ChartNoAxesCombined, History, ShieldCheck } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'

const items = [
  { to: '/', label: 'Home', icon: Home }, { to: '/workouts', label: 'Workouts', icon: Dumbbell }, { to: '/progress', label: 'Progress', icon: ChartNoAxesCombined }, { to: '/history', label: 'History', icon: History }, { to: '/admin', label: 'Admin', icon: ShieldCheck },
]

export function AppShell() {
  const { lock } = useApp()
  const location = useLocation()
  return <div className="app-shell">
    <header className="topbar"><NavLink to="/" className="brand"><span>⌁</span> PULSE</NavLink><button className="lock-button" onClick={lock}>Lock</button></header>
    <main className="page"><Outlet key={location.pathname} /></main>
    <nav className="bottom-nav">{items.map((item) => { const Icon = item.icon; return <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon size={20}/><span>{item.label}</span></NavLink> })}</nav>
  </div>
}
