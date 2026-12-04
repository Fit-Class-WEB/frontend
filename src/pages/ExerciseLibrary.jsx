import { useState } from 'react';
import ExerciseCard from '../components/ExerciseCard';
import { levels } from '../services/display';
import { useRequest } from '../services/useRequest';

export default function ExerciseLibrary() {
  const [search, setSearch] = useState('');
  const [muscle, setMuscle] = useState('');
  const [level, setLevel] = useState('');
  const groups = useRequest('/muscle-groups');
  const exercises = useRequest('/exercises?' + new URLSearchParams({ search, muscle, level }));

  return <div className="page stack">
    <header className="page-head"><h1>Exercise Library</h1><p className="muted">Find movements by muscle group and experience level.</p></header>
    <div className="card filters">
      <label>Search exercises<input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Exercise name or keyword" /></label>
      <label>Muscle group<select value={muscle} onChange={event => setMuscle(event.target.value)}>
        <option value="">All muscle groups</option>
        {groups.data?.map(group => <option key={group.muscle_id}>{group.muscle_name}</option>)}
      </select></label>
      <label>Experience level<select value={level} onChange={event => setLevel(event.target.value)}>
        <option value="">All levels</option>{levels.map(level => <option key={level}>{level}</option>)}
      </select></label>
    </div>
    {groups.error && <p className="notice error" role="alert">{groups.error}</p>}
    {exercises.loading && <p className="notice" role="status">Loading exercises…</p>}
    {exercises.error && <p className="notice error" role="alert">{exercises.error}</p>}
    {exercises.data && (exercises.data.length
      ? <><p className="muted" role="status">{exercises.data.length} exercises</p><div className="catalog-grid">
        {exercises.data.map(exercise => <ExerciseCard key={exercise.exercise_id} exercise={exercise} />)}
      </div></>
      : <p className="notice">No exercises found. {search || muscle || level ? 'Try different filters.' : 'Check that the exercise dataset has been seeded.'}</p>)}
  </div>;
}
