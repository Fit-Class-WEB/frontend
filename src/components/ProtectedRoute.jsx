import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../services/sessionContext';

export default function ProtectedRoute({ needsProfile = true }) {
  const { user, profile, loading, error, retry } = useSession();
  if (loading) return <main className="center-screen" role="status">Loading FitClass…</main>;
  if (error) return <main className="center-screen"><p role="alert">{error}</p><button className="button primary" onClick={retry}>Try again</button></main>;
  if (!user) return <Navigate to="/login" replace />;
  if (needsProfile && !profile) return <Navigate to="/onboarding" replace />;
  if (!needsProfile && profile) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
