import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AuthLayout from './layouts/AuthLayout'
import DashboardLayout from './layouts/DashboardLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import OAuthCallback from './pages/OAuthCallback'
import ManagerDashboard from './pages/ManagerDashboard'
import ParcelList from './features/parcels/ParcelList'
import ParcelDetail from './features/parcels/ParcelDetail'
import ParcelForm from './features/parcels/ParcelForm'
import ZoneList from './features/zones/ZoneList'
import ZoneDetail from './features/zones/ZoneDetail'
import ZoneForm from './features/zones/ZoneForm'
import ProductList from './features/products/ProductList'
import ProductForm from './features/products/ProductForm'
import ProtectedRoute from './components/ProtectedRoute'
import DriverDashboard from './pages/DriverDashboard'
import ClientDashboard from './pages/ClientDashboard'
import RecipientDashboard from './pages/RecipientDashboard'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/oauth/callback" element={<OAuthCallback />} />
        </Route>

        <Route element={<DashboardLayout />}>
          <Route path="/manager" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE']}>
              <ManagerDashboard />
            </ProtectedRoute>
          } />

          <Route path="/parcels" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_EXPEDITEUR']}>
              <ParcelList />
            </ProtectedRoute>
          } />

          <Route path="/parcels/new" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_EXPEDITEUR', 'ROLE_CLIENT']}>
              <ParcelForm />
            </ProtectedRoute>
          } />

          <Route path="/parcels/:id" element={
            <ProtectedRoute>
              <ParcelDetail />
            </ProtectedRoute>
          } />

          <Route path="/parcels/:id/edit" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_EXPEDITEUR']}>
              <ParcelForm />
            </ProtectedRoute>
          } />

          {/* Zone Management Routes */}
          <Route path="/zones" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_MANAGER']}>
              <ZoneList />
            </ProtectedRoute>
          } />

          <Route path="/zones/new" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_MANAGER']}>
              <ZoneForm />
            </ProtectedRoute>
          } />

          <Route path="/zones/:id" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_MANAGER']}>
              <ZoneDetail />
            </ProtectedRoute>
          } />

          <Route path="/zones/edit/:id" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_MANAGER']}>
              <ZoneForm />
            </ProtectedRoute>
          } />

          {/* Product Management Routes */}
          <Route path="/products" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_MANAGER']}>
              <ProductList />
            </ProtectedRoute>
          } />

          <Route path="/products/new" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_MANAGER']}>
              <ProductForm />
            </ProtectedRoute>
          } />

          <Route path="/products/edit/:id" element={
            <ProtectedRoute allowedRoles={['ROLE_GESTIONNAIRE', 'ROLE_MANAGER']}>
              <ProductForm />
            </ProtectedRoute>
          } />

          <Route path="/driver" element={
            <ProtectedRoute allowedRoles={['ROLE_LIVREUR']}>
              <DriverDashboard />
            </ProtectedRoute>
          } />

          <Route path="/client" element={
            <ProtectedRoute allowedRoles={['ROLE_CLIENT', 'ROLE_EXPEDITEUR']}>
              <ClientDashboard />
            </ProtectedRoute>
          } />

          <Route path="/recipient" element={
            <ProtectedRoute allowedRoles={['ROLE_DESTINATAIRE']}>
              <RecipientDashboard />
            </ProtectedRoute>
          } />

          {/* Compatibility routes for /dashboard prefix */}
          <Route path="/dashboard/recipient" element={
            <ProtectedRoute allowedRoles={['ROLE_DESTINATAIRE']}>
              <RecipientDashboard />
            </ProtectedRoute>
          } />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App


