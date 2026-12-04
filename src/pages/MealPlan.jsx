import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Dialog from '../components/Dialog';
import MealCard from '../components/MealCard';
import NutritionSummary from '../components/NutritionSummary';
import { PlanControls, PlanDialog, PlanStatus } from '../components/PlanControls';
import { mealTypes } from '../services/display';
import WeeklyCalendar from '../components/WeeklyCalendar';
import { todayIndex, week } from '../services/display';
import { usePlans } from '../services/usePlans';
import { useRequest } from '../services/useRequest';
import { useSession } from '../services/sessionContext';

function MealDialog({ kind, meal, day, plan, plans, close }) {
  const picker = kind === 'add' || kind === 'replace';
  const [mealType, setMealType] = useState(meal?.meal_type || 'Breakfast');
  const options = useRequest(picker ? '/meal-plan-items/options/' + plan.meal_plan_id + '?' + new URLSearchParams({ mealType }) : null);
  const available = options.data?.filter(option => option.meal_id !== meal?.meal_id) || [];
  const titles = { add: 'Add meal', replace: 'Replace meal', edit: 'Edit servings', remove: 'Remove meal' };

  function save(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (kind === 'add') {
      plans.change('/meal-plan-items', { method: 'POST', body: { ...body, meal_plan_id: plan.meal_plan_id, day_of_week: day.day_of_week } }, 'Meal added.', close);
    } else {
      plans.change('/meal-plan-items/' + meal.item_id, kind === 'remove' ? { method: 'DELETE' } : { method: 'PUT', body },
        kind === 'remove' ? 'Meal removed.' : kind === 'replace' ? 'Meal replaced.' : 'Servings updated.', close);
    }
  }

  return <Dialog title={titles[kind]} close={close} busy={plans.busy}>
    <form className="stack" onSubmit={save}>
      {meal && <p className="muted">{kind === 'remove' ? 'Remove ' + meal.name + ' from this day?' : meal.name}</p>}
      {kind === 'add' && <label>Meal type<select value={mealType} onChange={event => setMealType(event.target.value)}>
        {mealTypes.map(type => <option key={type}>{type}</option>)}
      </select></label>}
      {picker && <>
        {options.loading && <p role="status">Loading meals…</p>}
        {options.error && <p className="notice error" role="alert">{options.error}</p>}
        {options.data && (available.length ? <label>Meal<select key={mealType} name="meal_id" defaultValue="" required>
          <option value="" disabled>Select a meal</option>
          {available.map(option => <option key={option.meal_id} value={option.meal_id}>{option.name}</option>)}
        </select></label> : <p className="notice">There are no other meals for this goal and meal type.</p>)}
      </>}
      {(kind === 'add' || kind === 'edit') && <label>Servings<input type="number" name="servings" min="0.01" max="999.99"
        step="0.01" defaultValue={meal?.servings ?? 1} required /></label>}
      {plans.notice.error && <p className="notice error" role="alert">{plans.notice.error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="button" onClick={close} disabled={plans.busy}>Cancel</button>
        <button className={'button ' + (kind === 'remove' ? 'primary-danger' : 'primary')}
          disabled={plans.busy || (picker && !available.length)}>{plans.busy ? 'Please wait…' : titles[kind]}</button>
      </div>
    </form>
  </Dialog>;
}

export default function MealPlan() {
  const { profile } = useSession();
  const plans = usePlans('/meal-plans', 'meal_plan_id');
  const [params, setParams] = useSearchParams();
  const [dayIndex, setDayIndex] = useState(todayIndex);
  const [activeDialog, setDialog] = useState(null);
  const dialog = activeDialog || (params.has('create') ? { kind: 'create' } : null);
  const plan = plans.detail.data;
  const day = plan?.days[dayIndex];

  function close() {
    setDialog(null);
    plans.clearNotice();
    if (params.has('create')) {
      // Clear the dashboard's shortcut while preserving any selected plan.
      const next = new URLSearchParams(params);
      next.delete('create');
      setParams(next, { replace: true });
    }
  }

  const show = (kind, meal) => setDialog({ kind, meal });
  const planDialog = dialog && !['add', 'remove', 'edit', 'replace'].includes(dialog.kind);

  function changePlan(body) {
    if (body.plan_name !== undefined && !body.plan_name.trim() && dialog.kind === 'create') delete body.plan_name;
    const base = plan ? '/meal-plans/' + plan.meal_plan_id : '/meal-plans';
    const actions = {
      create: ['/meal-plans/generate', 'POST', 'Meal plan generated.'],
      rename: [base, 'PUT', 'Meal plan renamed.'],
      regenerate: [base + '/regenerate', 'POST', 'Meal plan regenerated.'],
      delete: [base, 'DELETE', 'Meal plan deleted.'],
    };
    const [url, method, message] = actions[dialog.kind];
    plans.change(url, { method, body: method !== 'DELETE' ? body : undefined }, message, close, dialog.kind === 'create');
  }

  return <div className="page stack">
    <header className="page-head"><h1>Meal Plan</h1><p className="muted">Plan a week of meals and see how your portions add up.</p></header>
    <PlanControls plans={plans} idKey="meal_plan_id" type="meal" open={show} create={() => show('create')} />
    <PlanStatus plans={plans} type="meal" hasDialog={Boolean(dialog)} />
    {day && <>
      <WeeklyCalendar days={plan.days} selected={dayIndex} onSelect={setDayIndex} meals />
      <div className="section-head"><div><p className="meta">{plan.goal_name}</p><h2>{week[dayIndex]}</h2></div>
        <button type="button" className="button" onClick={() => show('add')}><Plus size={17} />Add Meal</button></div>
      <NutritionSummary targets={plan.targets} totals={day.totals} />
      <p className="muted nutrition-note">Nutritional values are estimates. FitClass does not account for allergies or individual medical dietary requirements.</p>
      <div className="meal-plan-grid">
        {mealTypes.map(type => {
          const meals = day.meals.filter(meal => meal.meal_type === type);
          return <section className="stack" key={type}>
            <h3>{type}</h3>
            {meals.length ? meals.map(meal => <MealCard key={meal.item_id} meal={meal}>
              <button type="button" className="button compact" onClick={() => show('edit', meal)}>Edit</button>
              <button type="button" className="button compact" onClick={() => show('replace', meal)}>Replace</button>
              <button type="button" className="button compact danger" onClick={() => show('remove', meal)}>Remove</button>
            </MealCard>) : <p className="notice">No {type.toLowerCase()} planned.</p>}
          </section>;
        })}
      </div>
    </>}
    {planDialog && <PlanDialog kind={dialog.kind} type="meal" plan={plan} busy={plans.busy} error={plans.notice.error} close={close} submit={changePlan}>
      {dialog.kind === 'create' && <label>Plan name (optional)<input name="plan_name" maxLength={100} /></label>}
      {['create', 'regenerate'].includes(dialog.kind) && <>
        <p className="muted">Goal: {dialog.kind === 'create' ? profile.goal_name : plan.goal_name}. The calorie target is an editable template.</p>
        <label>Daily calorie target (kcal)<input type="number" name="daily_calorie_target" min="1" max="2147483647"
          defaultValue={dialog.kind === 'create' ? profile.daily_calorie_target : plan.daily_calorie_target} required /></label>
      </>}
    </PlanDialog>}
    {dialog && !planDialog && day && <MealDialog {...dialog} day={day} plan={plan} plans={plans} close={close} />}
  </div>;
}
