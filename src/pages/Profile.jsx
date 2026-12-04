import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExperienceField, FrequencyField, PersonalFields } from '../components/ProfileFields';
import { useRequest } from '../services/useRequest';
import { api } from '../services/api';
import { useSession } from '../services/sessionContext';

export default function Profile() {
  const { user, profile, setUser, setProfile, logout } = useSession();
  const navigate = useNavigate();
  const goals = useRequest('/fitness-goals');
  const [values, setValues] = useState({ ...profile, units: 'metric', name: user.name });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ text: '', error: false });
  const update = patch => setValues(previous => ({ ...previous, ...patch }));

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setNotice({ text: '', error: false });
    try {
      const result = await api('/profile', { method: 'PUT', body: values });
      setUser(result.user);
      setProfile(result.profile);
      setNotice({ text: 'Profile saved.', error: false });
    } catch (error) {
      setNotice({ text: error.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  async function remove(account) {
    const message = account ? 'Delete your account and all saved plans? This cannot be undone.' :
      'Delete your fitness profile? You can set it up again and keep your saved plans.';
    if (!window.confirm(message)) return;
    setBusy(true);
    setNotice({ text: '', error: false });
    try {
      await api(account ? '/auth/account' : '/profile', { method: 'DELETE' });
      if (account) {
        logout();
      } else {
        setProfile(null);
        navigate('/onboarding', { replace: true });
      }
    } catch (error) {
      setNotice({ text: error.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return <div className="page stack">
    <header className="page-head"><h1>Profile</h1><p className="muted">Update the information FitClass uses for new plans.</p></header>
    <div className="card form-panel">
      <form className="stack" onSubmit={save}>
        <h2>Personal information</h2>
        <label>Full name<input value={values.name} maxLength={100} onChange={event => update({ name: event.target.value })} required /></label>
        <PersonalFields values={values} update={update} />
        <h2>Fitness preferences</h2>
        <div className="field-grid">
          <label>Fitness goal<select value={values.goal_id} onChange={event => update({ goal_id: event.target.value })} required>
            {!goals.data && <option value={profile.goal_id}>{profile.goal_name}</option>}
            {goals.data?.map(goal => <option key={goal.goal_id} value={goal.goal_id}>{goal.goal_name}</option>)}
          </select></label>
          <FrequencyField value={values.workout_frequency} change={workout_frequency => update({ workout_frequency })} />
          <ExperienceField value={values.experience_level} change={experience_level => update({ experience_level })} />
        </div>
        {goals.error && <p role="alert" className="notice error">{goals.error}</p>}
        <div><button className="button primary" disabled={busy}>{busy ? 'Please wait…' : 'Save Changes'}</button></div>
      </form>
    </div>
    {notice.text && <p className={'notice' + (notice.error ? ' error' : '')} role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}
    <section className="card form-panel stack"><h2>Delete profile or account</h2>
      <div className="flex flex-wrap gap-3"><button type="button" className="button danger" onClick={() => remove(false)} disabled={busy}>Delete Profile</button>
        <button type="button" className="button danger" onClick={() => remove(true)} disabled={busy}>Delete Account</button></div>
    </section>
  </div>;
}
