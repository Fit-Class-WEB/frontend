import { useState } from 'react';
import { Plus } from 'lucide-react';
import Dialog from '../components/Dialog';
import ExerciseCard from '../components/ExerciseCard';
import { PlanControls, PlanDialog, PlanStatus } from '../components/PlanControls';
import WeeklyCalendar from '../components/WeeklyCalendar';
import { todayIndex, week } from '../services/display';
import { usePlans } from '../services/usePlans';
import { useRequest } from '../services/useRequest';

function ExerciseDialog({ kind, exercise, day, plans, close }) {
  const timed = exercise?.exercise_type === 'Timed';
  const picker = kind === 'add' || kind === 'replace';
  const options = useRequest(picker ? '/workout-exercises/options/' + day.day_id : null);
  const scheduled = new Set(day.exercises.map(exercise => exercise.exercise_id));
  const available = options.data?.filter(option => !scheduled.has(option.exercise_id)) || [];
  const titles = { add: 'Add exercise', edit: 'Edit exercise', replace: 'Replace exercise', remove: 'Remove exercise' };

  function save(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (kind === 'add') {
      plans.change('/workout-exercises', { method: 'POST', body: { ...body, day_id: day.day_id } }, 'Exercise added.', close);
      return;
    }
    const url = '/workout-exercises/' + day.day_id + '/' + exercise.exercise_id;
    plans.change(url, kind === 'remove' ? { method: 'DELETE' } : { method: 'PUT', body },
      kind === 'remove' ? 'Exercise removed.' : kind === 'replace' ? 'Exercise replaced.' : 'Exercise updated.', close);
  }

  return <Dialog title={titles[kind]} close={close} busy={plans.busy}>
    <form className="stack" onSubmit={save}>
      {exercise && <p className="muted">{kind === 'remove' ? 'Remove ' + exercise.name + ' from this day?' : exercise.name}</p>}
      {picker && <>
        {options.loading && <p role="status">Loading suitable exercises…</p>}
        {options.error && <p role="alert" className="notice error">{options.error}</p>}
        {options.data && (available.length ? <label>Exercise<select name="exercise_id" defaultValue="" required>
          <option value="" disabled>Select an exercise</option>
          {available.map(option => <option value={option.exercise_id} key={option.exercise_id}>
            {option.name} · {option.muscle_group} · {option.level}
          </option>)}
        </select></label> : <p className="notice">No other suitable exercises are available for this day.</p>)}
      </>}
      {kind === 'edit' && <div className="field-grid">
        <label>Sets<input type="number" name="sets" min="1" max="100" defaultValue={exercise.sets} required /></label>
        {timed
          ? <label>Duration (seconds)<input type="number" name="duration_seconds" min="1" max="86400" defaultValue={exercise.duration_seconds} required /></label>
          : <label>Repetitions<input type="number" name="reps" min="1" max="1000" defaultValue={exercise.reps} required /></label>}
        <label>Rest (seconds)<input type="number" name="rest_time" min="0" max="86400" defaultValue={exercise.rest_time} required /></label>
      </div>}
      {plans.notice.error && <p className="notice error" role="alert">{plans.notice.error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="button" onClick={close} disabled={plans.busy}>Cancel</button>
        <button className={'button ' + (kind === 'remove' ? 'primary-danger' : 'primary')}
          disabled={plans.busy || (picker && !available.length)}>{plans.busy ? 'Please wait…' : titles[kind]}</button>
      </div>
    </form>
  </Dialog>;
}

export default function WorkoutPlan() {
  const plans = usePlans('/workouts', 'plan_id');
  const [dayIndex, setDayIndex] = useState(todayIndex);
  const [dialog, setDialog] = useState(null);
  const plan = plans.detail.data;
  const day = plan?.days[dayIndex];
  const close = () => {
    setDialog(null);
    plans.clearNotice();
  };
  const show = (kind, exercise) => setDialog({ kind, exercise });
  const planDialog = dialog && !['add', 'remove', 'edit', 'replace'].includes(dialog.kind);

  function changePlan(body) {
    if (body.plan_name !== undefined && !body.plan_name.trim() && dialog.kind === 'create') delete body.plan_name;
    const base = plan ? '/workouts/' + plan.plan_id : '/workouts';
    const actions = {
      create: ['/workouts/generate', 'POST', 'Workout plan generated.'],
      rename: [base, 'PUT', 'Workout plan renamed.'],
      regenerate: [base + '/regenerate', 'POST', 'Workout plan regenerated.'],
      delete: [base, 'DELETE', 'Workout plan deleted.'],
    };
    const [url, method, message] = actions[dialog.kind];
    plans.change(url, { method, body: method !== 'DELETE' ? body : undefined }, message, close, dialog.kind === 'create');
  }

  return <div className="page stack">
    <header className="page-head"><h1>Workout Plan</h1><p className="muted">Build and edit your weekly workout schedule.</p></header>
    <PlanControls plans={plans} idKey="plan_id" type="workout" open={show} create={() => show('create')} />
    <PlanStatus plans={plans} type="workout" hasDialog={Boolean(dialog)} />
    {day && <>
      <WeeklyCalendar days={plan.days} selected={dayIndex} onSelect={setDayIndex} />
      <section className="stack">
        <div className="section-head"><div><p className="meta">{week[dayIndex]}</p><h2>{day.workout_name}</h2>
          {day.muscle_groups.length > 0 && <p className="muted">{day.muscle_groups.join(' · ')}</p>}
        </div>{day.workout_name !== 'Rest' && <button type="button" className="button" onClick={() => show('add')}><Plus size={17} />Add Exercise</button>}</div>
        {day.exercises.length ? <div className="catalog-grid">
          {day.exercises.map(exercise => <ExerciseCard key={exercise.exercise_id} exercise={exercise}>
            <button type="button" className="button compact" onClick={() => show('edit', exercise)}>Edit</button>
            <button type="button" className="button compact" onClick={() => show('replace', exercise)}>Replace</button>
            <button type="button" className="button compact danger" onClick={() => show('remove', exercise)}>Remove</button>
          </ExerciseCard>)}
        </div> : <p className="notice">{day.workout_name === 'Rest' ? 'You have a rest day scheduled.' : 'No exercises are scheduled for this day.'}</p>}
      </section>
    </>}
    {planDialog && <PlanDialog kind={dialog.kind} type="workout" plan={plan} busy={plans.busy} error={plans.notice.error} close={close} submit={changePlan}>
      {dialog.kind === 'create' && <label>Plan name (optional)<input name="plan_name" maxLength={100} /></label>}
    </PlanDialog>}
    {dialog && !planDialog && day && <ExerciseDialog {...dialog} day={day} plans={plans} close={close} />}
  </div>;
}
