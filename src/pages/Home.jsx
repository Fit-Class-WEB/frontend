import { ArrowDown, ArrowRight, CalendarDays, Check, Dumbbell, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useSession } from '../services/sessionContext';

const features = [
  [Dumbbell, 'Workout planning', 'Get a weekly schedule with exercises, sets, reps, and rest periods suited to your experience.'],
  [Utensils, 'Meal planning', 'Plan meals around your fitness goal, adjust portions, and see how the totals compare with your targets.'],
  [CalendarDays, 'An organized week', 'See your workout and meal plans side by side, and change either one as your schedule evolves.'],
];

export default function Home() {
  const { user } = useSession();
  const start = user ? '/dashboard' : '/register';
  return <>
    <Navbar />
    <main>
      <section className="hero wrap">
        <div>
          <h1>Your Fitness Journey <span>Starts Here.</span></h1>
          <p>Build a workout routine and meal plan that fit your goals, schedule, and lifestyle.</p>
          <div className="flex flex-wrap gap-3"><Link to={start} className="button primary large">{user ? 'Open dashboard' : 'Get Started'}<ArrowRight size={19} /></Link>
            <a className="button large" href="#how-it-works">How it works <ArrowDown size={17} /></a></div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-preview">
            <div className="preview-heading"><span className="preview-icon"><CalendarDays size={23} /></span><strong>Your week</strong></div>
            <div className="preview-week">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <span key={index}>{day}</span>)}</div>
            <div className="preview-row"><span className="preview-icon"><Dumbbell size={21} /></span><strong>Workout plan</strong><Check size={17} /></div>
            <div className="preview-row"><span className="preview-icon meal-preview"><Utensils size={20} /></span><strong>Meal plan</strong><Check size={17} /></div>
          </div>
        </div>
      </section>
      <section id="features" className="landing-features">
        <div className="wrap">
          <h2>Plan your workouts and meals in one place</h2>
          <div className="feature-grid">{features.map(([Icon, title, description]) => <article className="card catalog-card" key={title}>
            <span className="tile-icon"><Icon size={22} /></span><h3>{title}</h3><p className="muted">{description}</p>
          </article>)}</div>
        </div>
      </section>
      <section className="wrap landing-steps" id="how-it-works">
        <h2>How FitClass works</h2>
        <ol className="feature-grid">
          <li><h3>Set your goal</h3><p className="muted">Choose a fitness goal, your experience level, and how often you want to work out.</p></li>
          <li><h3>Generate your plans</h3><p className="muted">FitClass builds a week of workouts and meals from its exercise and meal libraries.</p></li>
          <li><h3>Make them yours</h3><p className="muted">Swap exercises or meals, adjust portions, and revisit your saved plans anytime.</p></li>
        </ol>
        <Link to={start} className="button primary large">{user ? 'Open dashboard' : 'Get Started'}<ArrowRight size={19} /></Link>
      </section>
    </main>
    <footer className="wrap site-footer"><strong>FitClass</strong><span>Workout and meal planning</span></footer>
  </>;
}
