import { useState } from 'react';
import MealCard from '../components/MealCard';
import { mealTypes } from '../services/display';
import { useRequest } from '../services/useRequest';

export default function MealLibrary() {
  const [search, setSearch] = useState('');
  const [goal, setGoal] = useState('');
  const [mealType, setMealType] = useState('');
  const goals = useRequest('/fitness-goals');
  const meals = useRequest('/meals?' + new URLSearchParams({ search, goal, mealType }));

  return <div className="page stack">
    <header className="page-head"><h1>Meal Library</h1><p className="muted">Browse meals and nutrition information for one serving.</p></header>
    <div className="card filters">
      <label>Search meals<input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Meal name or keyword" /></label>
      <label>Fitness goal<select value={goal} onChange={event => setGoal(event.target.value)}>
        <option value="">All goals</option>{goals.data?.map(goal => <option key={goal.goal_id}>{goal.goal_name}</option>)}
      </select></label>
      <label>Meal type<select value={mealType} onChange={event => setMealType(event.target.value)}>
        <option value="">All meal types</option>{mealTypes.map(type => <option key={type}>{type}</option>)}
      </select></label>
    </div>
    {goals.error && <p className="notice error" role="alert">{goals.error}</p>}
    {meals.loading && <p className="notice" role="status">Loading meals…</p>}
    {meals.error && <p className="notice error" role="alert">{meals.error}</p>}
    {meals.data && (meals.data.length
      ? <><p className="muted" role="status">{meals.data.length} meals</p><div className="catalog-grid">
        {meals.data.map(meal => <MealCard key={meal.meal_id} meal={meal} />)}
      </div></>
      : <p className="notice">No meals found. {search || goal || mealType ? 'Try different filters.' : 'Check that the meal dataset has been seeded.'}</p>)}
  </div>;
}
