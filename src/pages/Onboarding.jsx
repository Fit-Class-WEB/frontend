import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ExperienceField, FrequencyField, PersonalFields } from '../components/ProfileFields';
import { api } from '../services/api';
import { useSession } from '../services/sessionContext';
import { useRequest } from '../services/useRequest';

const titles = ['Personal information', 'Fitness goal', 'Workout frequency', 'Experience level', 'Review your profile'];
const descriptions = ['Enter your measurements in the units you use.', 'Choose the goal you want your plans to support.',
  'Choose how many days you can set aside for workouts.', 'Choose the level that best matches your current experience.', 'Check your choices before saving.'];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState({
    units: 'metric', age: '', height: '', weight: '', target_weight: '', goal_id: '', workout_frequency: '', experience_level: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const goals = useRequest('/fitness-goals');
  const { setUser, setProfile } = useSession();
  const navigate = useNavigate();
  const update = patch => setValues(previous => ({ ...previous, ...patch }));
  const selectedGoal = goals.data?.find(goal => goal.goal_id === Number(values.goal_id));

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (step < 4) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    try {
      const result = await api('/profile', { method: 'POST', body: values });
      setUser(result.user);
      setProfile(result.profile);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const metric = values.units === 'metric';
  const review = [['Age', values.age], ['Height', values.height + (metric ? ' cm' : ' in')], ['Current weight', values.weight + (metric ? ' kg' : ' lb')],
    ['Target weight', values.target_weight + (metric ? ' kg' : ' lb')], ['Goal', selectedGoal?.goal_name],
    ['Workout frequency', values.workout_frequency + ' per week'], ['Experience level', values.experience_level]];
  return <><Navbar /><main className="auth-shell">
    <section className="card auth-card onboarding">
      <p className="meta">Step {step + 1} of 5</p>
      <progress value={step + 1} max="5" aria-label="Onboarding progress" />
      <h1>{titles[step]}</h1><p className="muted">{descriptions[step]}</p>
      <form className="stack" onSubmit={submit}>
        {step === 0 && <PersonalFields values={values} update={update} />}
        {step === 1 && <fieldset className="choices"><legend className="sr-only">Fitness goal</legend>
          {goals.loading && <p role="status">Loading goals…</p>}
          {goals.error && <p role="alert" className="notice error">{goals.error}</p>}
          {goals.data?.length === 0 && <p className="notice">No fitness goals are available. Run the database seed to get started.</p>}
          {goals.data?.map(goal => <label key={goal.goal_id} className="choice">
            <input type="radio" name="goal" value={goal.goal_id} checked={Number(values.goal_id) === goal.goal_id}
              onChange={event => update({ goal_id: event.target.value })} required />
            <span><strong>{goal.goal_name}</strong><small>{goal.description}</small></span>
          </label>)}
        </fieldset>}
        {step === 2 && <FrequencyField value={values.workout_frequency} change={workout_frequency => update({ workout_frequency })} />}
        {step === 3 && <ExperienceField value={values.experience_level} change={experience_level => update({ experience_level })} />}
        {step === 4 && <dl className="review-grid">{review.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        {error && <p className="notice error" role="alert">{error}</p>}
        <div className="flex flex-wrap justify-between gap-3">
          {step > 0 && <button type="button" className="button" disabled={busy} onClick={() => { setStep(step - 1); setError(''); }}><ArrowLeft size={17} />Back</button>}
          <button className="button primary ml-auto" disabled={busy || (step === 1 && !selectedGoal)}>
            {step === 4 ? 'Save Profile' : 'Continue'} {step === 4 ? <Check size={17} /> : <ArrowRight size={17} />}
          </button>
        </div>
      </form>
    </section>
  </main></>;
}
