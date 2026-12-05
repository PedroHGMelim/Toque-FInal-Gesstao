import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Login from './components/LoginScreen';
import Register from './components/RegisterScreen';
import ResetPassword from './components/ResetPasswordScreen';
import HomeScreen from './components/HomeScreen';
import ClientFormScreen from './components/ClientFormScreen';
import ClientDetailsScreen from './components/ClientDetailsScreen';
import { getSessionUser } from './services/storage';

function PrivateRoute({ children }) {
  const user = getSessionUser();
  if (!user) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/Register" element={<Register />} />
        <Route path="/ResetPassword" element={<ResetPassword />} />

        <Route
          path="/Home"
          element={
            <PrivateRoute>
              <HomeScreen />
            </PrivateRoute>
          }
        />
        <Route
          path="/CadastrarCliente"
          element={
            <PrivateRoute>
              <ClientFormScreen />
            </PrivateRoute>
          }
        />
        <Route
          path="/Cliente/:id"
          element={
            <PrivateRoute>
              <ClientDetailsScreen />
            </PrivateRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;