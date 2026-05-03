import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/auth/Login'
import AdminDashboard from './pages/admin/Dashboard'
import DocenteDashboard from './pages/docente/Dashboard'
import GenitoreDashboard from './pages/genitore/Dashboard'
import Classi from './pages/admin/Classi'
import Materie from './pages/admin/Materie'
import Anagrafiche from './pages/admin/Anagrafiche'
import Rette from './pages/admin/Rette'
import Comunicazioni from './pages/admin/Comunicazioni'
import DocenteLayout from './components/layout/DocenteLayout'
import AdminLayout from './components/layout/AdminLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import Registro from './pages/docente/Registro'
import Voti from './pages/docente/Voti'
import Note from './pages/docente/Note'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="anagrafiche" element={<Anagrafiche />} />
        <Route path="classi" element={<Classi />} />
        <Route path="materie" element={<Materie />} />
        <Route path="rette" element={<Rette />} />
        <Route path="comunicazioni" element={<Comunicazioni />} />
      </Route>
      <Route path="/docente" element={<ProtectedRoute><DocenteLayout /></ProtectedRoute>}>
        <Route index element={<DocenteDashboard />} />
        <Route path="registro" element={<Registro />} />
        <Route path="voti" element={<Voti />} />
        <Route path="note" element={<Note />} />
      </Route>
      <Route path="/genitore/*" element={<ProtectedRoute><GenitoreDashboard /></ProtectedRoute>} />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App