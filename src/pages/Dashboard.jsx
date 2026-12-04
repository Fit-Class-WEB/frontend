import { useState } from 'react';
import { ArrowRight, CalendarDays, Dumbbell, Flag, Scale, Utensils } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useSession } from '../services/sessionContext';
import { useRequest } from '../services/useRequest';
import { formatNumber } from '../services/display';
import NutritionSummary from '../components/NutritionSummary';
import { todayIndex, week } from '../services/display';

export default function Dashboard() {
  const { user, profile } = useSession();
  const [workoutId, setWorkoutId] = useState('');
  const [mealPlanId, setMealPlanId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const dashboard = useRequest('/dashboard?' + new URLSearchParams({ workoutId, mealPlanId }));
  const today = todayIndex();
  const workout = dashboard.data?.workout?.days[today];
  const mealPlan = dashboard.data?.mealPlan;
  const mealDay = mealPlan?.days[today];

  async function generateWorkout() {
    setBusy(true);
    setError('');
    try {
      const plan = await api('/workouts/generate', { method: 'POST' });
      navigate('/workouts?plan=' + plan.plan_id);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const stats = [
    [Flag, 'Fitness goal', profile.goal_name],
    [Scale, 'Current weight', formatNumber(profile.weight) + ' kg'],
    [Scale, 'Target weight', formatNumber(profile.target_weight) + ' kg'],
    [CalendarDays, 'Workout frequency', profile.workout_frequency + (profile.workout_frequency === 1 ? ' day / week' : ' days / week')],
    [Dumbbell, 'Experience level', profile.experience_level],
  ];

  return <div className="page stack">
    <header className="page-head">
      <p className="meta">{week[today]}</p>
      <h1>Welcome, {user.name.split(' ')[0]}</h1><p className="muted">See what you have planned for today.</p>
    </header>
    <div className="stats-grid">{stats.map(([Icon, label, value]) => <article className="card stat-card" key={label}>
      <span className="tile-icon"><Icon size={18} /></span><span className="meta">{label}</span><strong>{value}</strong>
    </article>)}</div>
    {dashboard.loading && <p className="notice" role="status">Loading your plans…</p>}
    {(error || dashboard.error) && <p className="notice error" role="alert">{error || dashboard.error}</p>}
    {dashboard.data && <>
      <div className="two-column">
        <section className="card form-panel stack">
          <div className="section-title"><span className="tile-icon"><Dumbbell size={20} /></span><h2>Today’s workout</h2></div>
          {dashboard.data.workouts.length > 0 && <label>Workout plan<select value={workoutId || dashboard.data.workout?.plan_id}
            onChange={event => setWorkoutId(event.target.value)}>{dashboard.data.workouts.map(plan => <option key={plan.plan_id} value={plan.plan_id}>{plan.plan_name}</option>)}</select></label>}
          {workout ? <div><h3>{workout.workout_name}</h3>
            {workout.exercises.length ? <ul className="detail-list">{workout.exercises.map(exercise => <li key={exercise.exercise_id}>
              <span>{exercise.name}</span><small>{exercise.sets} × {exercise.reps ? exercise.reps + ' reps' : exercise.duration_seconds + ' s'}</small>
            </li>)}</ul> : <p className="muted">{workout.workout_name === 'Rest' ? 'You have a rest day scheduled.' : 'No exercises are scheduled for today.'}</p>}
          </div> : <p className="muted">Generate a weekly workout plan to see what’s on your schedule.</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="button primary" onClick={generateWorkout} disabled={busy}>{busy ? 'Generating…' : 'Generate Workout Plan'}</button>
            {workout && <Link className="button" to={'/workouts?plan=' + dashboard.data.workout.plan_id}>Open Plan <ArrowRight size={15} /></Link>}
          </div>
        </section>
        <section className="card form-panel stack">
          <div className="section-title"><span className="tile-icon"><Utensils size={20} /></span><h2>Today’s meals</h2></div>
          {dashboard.data.meals.length > 0 && <label>Meal plan<select value={mealPlanId || mealPlan?.meal_plan_id}
            onChange={event => setMealPlanId(event.target.value)}>{dashboard.data.meals.map(plan => <option key={plan.meal_plan_id} value={plan.meal_plan_id}>{plan.plan_name}</option>)}</select></label>}
          <p className="muted">Daily calorie target <strong>{formatNumber(mealPlan?.daily_calorie_target ?? profile.daily_calorie_target)} kcal</strong></p>
          {mealDay?.meals.length ? <ul className="detail-list">{mealDay.meals.map(meal => <li key={meal.item_id}>
            <span>{meal.name}</span><small>{meal.meal_type}</small>
          </li>)}</ul> : <p className="muted">{mealPlan ? 'No meals are planned for today.' : 'Generate a meal plan to see your meals and nutrition totals here.'}</p>}
          <div className="flex flex-wrap gap-2">
            <Link className="button primary" to="/meal-plan?create=1">Generate Meal Plan</Link>
            {mealPlan && <Link className="button" to={'/meal-plan?plan=' + mealPlan.meal_plan_id}>Open Plan <ArrowRight size={15} /></Link>}
          </div>
        </section>
      </div>
      {mealDay && <NutritionSummary targets={mealPlan.targets} totals={mealDay.totals} />}
    </>}
  </div>;
}
