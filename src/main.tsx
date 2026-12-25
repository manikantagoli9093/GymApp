import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { AppProvider, useApp } from './context/AppContext'
import { Admin } from './pages/Admin'
import { History } from './pages/History'
import { Home } from './pages/Home'
import { Login, Setup } from './pages/Login'
import { Progress } from './pages/Progress'
import { WorkoutDetails } from './pages/WorkoutDetails'
import { Workouts } from './pages/Workouts'
import './styles.css'

function SecureApp() {
  const { store, unlocked } = useApp()
  if (!store.passcodes) return <Setup/>
  if (!unlocked) return <Login/>
  return <AppShell/>
}

const router = createBrowserRouter([{ path: '/', element: <SecureApp/>, children: [
  { index: true, element: <Home/> }, { path: 'workouts', element: <Workouts/> }, { path: 'workouts/:kind', element: <WorkoutDetails/> }, { path: 'progress', element: <Progress/> }, { path: 'history', element: <History/> }, { path: 'admin', element: <Admin/> }, { path: '*', element: <Navigate to="/" replace/> },
] }])

createRoot(document.getElementById('root')!).render(<StrictMode><AppProvider><RouterProvider router={router}/></AppProvider></StrictMode>)

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(() => undefined))
