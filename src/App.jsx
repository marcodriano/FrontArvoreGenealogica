import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import WakingUp from './components/WakingUp';
import { useAuth } from './context/auth';
import AuthProvider from './context/AuthProvider';
import Login from './pages/Login';

// A tela da árvore traz o React Flow; quem ainda vai entrar não precisa esperar por ele.
const Home = lazy(() => import('./pages/Home'));

function AppRoutes() {
  const { user, status, error, retry, logout } = useAuth();

  if (status !== 'ready') {
    return <WakingUp error={status === 'failed' ? error : ''} onRetry={retry} onLeave={logout} />;
  }
  return (
    <Suspense fallback={<WakingUp />}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/home" replace /> : <Login />} />
        {/* A chave recria a tela ao trocar de conta, sem restos da árvore anterior. */}
        <Route path="/home" element={user ? <Home key={user.id} /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to={user ? '/home' : '/login'} replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
