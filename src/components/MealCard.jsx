import { formatNumber } from '../services/display';
import { Utensils } from 'lucide-react';

export default function MealCard({ meal, children }) {
  const servings = Number(meal.servings ?? 1);
  return <article className="card catalog-card">
    <div className="flex items-start justify-between gap-3"><span className="tile-icon"><Utensils size={20} /></span><span className="tag">{meal.meal_type}</span></div>
    <div><p className="meta">{meal.goal_name || formatNumber(servings, 2) + (servings === 1 ? ' serving' : ' servings')}</p><h3>{meal.name}</h3></div>
    <p className="muted">{meal.description}</p>
    <dl className="card-numbers four">
      <div><dt>Calories</dt><dd>{formatNumber(meal.calories * servings)}<span> kcal</span></dd></div>
      <div><dt>Protein</dt><dd>{formatNumber(meal.protein_g * servings)}<span> g</span></dd></div>
      <div><dt>Carbs</dt><dd>{formatNumber(meal.carbs_g * servings)}<span> g</span></dd></div>
      <div><dt>Fat</dt><dd>{formatNumber(meal.fat_g * servings)}<span> g</span></dd></div>
    </dl>
    {children && <div className="card-actions">{children}</div>}
  </article>;
}
