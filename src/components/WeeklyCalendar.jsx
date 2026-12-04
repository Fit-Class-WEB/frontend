import { week } from '../services/display';

export default function WeeklyCalendar({ days, selected, onSelect, meals = false }) {
  return <div className="week-grid" role="group" aria-label={meals ? 'Meal plan days' : 'Workout days'}>
    {days.map((day, index) => {
      const count = meals ? day.meals.length : day.exercises.length;
      const title = meals ? count + (count === 1 ? ' meal' : ' meals') : day.workout_name;
      return <button key={day.day_of_week} type="button" className="week-day" aria-pressed={selected === index}
        onClick={() => onSelect(index)}>
        <span>{week[index]}</span><strong>{title}</strong>
        {!meals && <small>{day.workout_name === 'Rest' ? 'Recovery day' : count + (count === 1 ? ' exercise' : ' exercises')}</small>}
        {!meals && day.muscle_groups.length > 0 && <small>{day.muscle_groups.join(', ')}</small>}
      </button>;
    })}
  </div>;
}
