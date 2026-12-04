import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ExerciseLibrary from './pages/ExerciseLibrary';
import Home from './pages/Home';
import Login from './pages/Login';
import MealLibrary from './pages/MealLibrary';
import MealPlan from './pages/MealPlan';
import Onboarding from './pages/Onboarding';
import Profile from './pages/Profile';
import Register from './pages/Register';
import WorkoutPlan from './pages/WorkoutPlan';
import { SessionProvider } from './services/session';

export default function App() {
  return <BrowserRouter><SessionProvider>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute needsProfile={false} />}><Route path="/onboarding" element={<Onboarding />} /></Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<Sidebar />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/workouts" element={<WorkoutPlan />} />
          <Route path="/exercises" element={<ExerciseLibrary />} />
          <Route path="/meal-plan" element={<MealPlan />} />
          <Route path="/meals" element={<MealLibrary />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>
      <Route path="*" element={<main className="center-screen"><h1>Page not found</h1><Link className="button primary" to="/">Back to FitClass</Link></main>} />
    </Routes>
  </SessionProvider></BrowserRouter>;
}
