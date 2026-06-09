import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useContext } from 'react'
import { AuthProvider, AuthContext } from './context/AuthContext'
import { SettingsProvider } from './context/SettingsContext'
import { CartProvider } from './context/CartContext'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './components/shared/Toast'
import AppHeader from './components/shared/AppHeader'
import BottomNav from './components/shared/BottomNav'
import LoginPage from './pages/LoginPage'
import POSPage from './pages/POSPage'
import DashboardPage from './pages/DashboardPage'
import MenuPage from './pages/MenuPage'
import InventoryPage from './pages/InventoryPage'
import OrdersPage from './pages/OrdersPage'
import StaffPage from './pages/StaffPage'
import SettingsPage from './pages/SettingsPage'

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin } = useContext(AuthContext)
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/pos" replace />
  return children
}

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}

function AppRoutes() {
  const { user } = useContext(AuthContext)

  return (
    <Routes>
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to={user.role === 'admin' ? '/dashboard' : '/pos'} replace />} />
      <Route path="/pos" element={<ProtectedRoute><AppLayout><POSPage /></AppLayout></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute adminOnly><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
      <Route path="/menu" element={<ProtectedRoute adminOnly><AppLayout><MenuPage /></AppLayout></ProtectedRoute>} />
      <Route path="/inventory" element={<ProtectedRoute adminOnly><AppLayout><InventoryPage /></AppLayout></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><AppLayout><OrdersPage /></AppLayout></ProtectedRoute>} />
      <Route path="/staff" element={<ProtectedRoute adminOnly><AppLayout><StaffPage /></AppLayout></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute adminOnly><AppLayout><SettingsPage /></AppLayout></ProtectedRoute>} />
      <Route path="*" element={<Navigate to={user ? '/pos' : '/login'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>
            <ThemeProvider>
              <ToastProvider>
                <AppRoutes />
              </ToastProvider>
            </ThemeProvider>
          </CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  )
}
