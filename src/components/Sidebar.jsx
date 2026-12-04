import { useState } from 'react';
import { BookOpen, CalendarDays, Dumbbell, LayoutDashboard, LogOut, Menu, UserRound, Utensils, X } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSession } from '../services/sessionContext';
import { Brand } from './Navbar';

const links = [
  ['/dashboard', 'Dashboard', LayoutDashboard],
  ['/workouts', 'Workout Plan', CalendarDays],
  ['/exercises', 'Exercise Library', Dumbbell],
  ['/meal-plan', 'Meal Plan', Utensils],
  ['/meals', 'Meal Library', BookOpen],
  ['/profile', 'Profile', UserRound],
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useSession();
  return <div className="app-layout">
    <aside className="sidebar">
      <div className="sidebar-top"><Brand /><button className="button menu-button" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'}
        aria-expanded={open} aria-controls="app-navigation" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button></div>
      <nav id="app-navigation" className={'sidebar-nav' + (open ? ' open' : '')} aria-label="FitClass navigation">
        {links.map(([to, label, Icon]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}><Icon size={19} />{label}</NavLink>)}
        <button className="logout" type="button" onClick={logout}><LogOut size={19} />Logout</button>
      </nav>
      <div className="sidebar-user"><span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div>
    </aside>
    <main className="app-main"><Outlet /></main>
  </div>;
}
