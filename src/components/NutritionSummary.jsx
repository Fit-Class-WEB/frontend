import { formatNumber } from '../services/display';

const nutrients = [['calories', 'Calories', 'kcal'], ['protein', 'Protein', 'g'], ['carbs', 'Carbohydrates', 'g'], ['fat', 'Fat', 'g']];

export default function NutritionSummary({ targets, totals }) {
  return <section className="card nutrition-summary">
    <h3>Daily nutrition</h3>
    <div className="nutrition-grid">{nutrients.map(([key, label, unit]) => {
      const diff = totals[key] - targets[key];
      const percent = targets[key] > 0 ? Math.min(100, totals[key] / targets[key] * 100) : (totals[key] > 0 ? 100 : 0);
      return <div key={key}>
        <span className="meta">{label}</span>
        <p><strong>{formatNumber(totals[key])}</strong> <span className="muted">/ {formatNumber(targets[key])} {unit}</span></p>
        <progress max="100" value={percent} aria-label={label + ' target progress'} />
        <small className="muted">{Math.abs(diff) < 0.05 ? 'At target' : formatNumber(Math.abs(diff)) + ' ' + unit + (diff > 0 ? ' over' : ' below') + ' target'}</small>
      </div>;
    })}</div>
  </section>;
}
