import { ArrowUpRight, Dumbbell } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useSession } from '../services/sessionContext';

export function Brand() {
  return <Link to="/" className="brand"><span className="brand-icon"><Dumbbell size={19} /></span>Fit<span>Class</span></Link>;
}

export default function Navbar() {
  const { user, logout } = useSession();
  return <header className="site-header">
    <nav className="site-nav wrap" aria-label="Main navigation">
      <Brand />
      <div className="site-sections"><a href="/#features">Features</a><a href="/#how-it-works">How it works</a></div>
      <div className="site-actions">
        {user ? <>
          <button type="button" className="nav-login" onClick={logout}>Logout</button>
          <NavLink className="button nav-primary" to="/dashboard">Dashboard <ArrowUpRight size={16} aria-hidden="true" /></NavLink>
        </> : <>
          <NavLink className="nav-login" to="/login">Log in</NavLink>
          <NavLink className="button nav-primary" to="/register">Get started <ArrowUpRight size={16} aria-hidden="true" /></NavLink>
        </>}
      </div>
    </nav>
  </header>;
}
