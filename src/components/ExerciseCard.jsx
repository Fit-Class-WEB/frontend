import { Dumbbell } from 'lucide-react';

export default function ExerciseCard({ exercise, children }) {
  const timed = exercise.exercise_type === 'Timed';
  return <article className="card catalog-card">
    <div className="flex items-start justify-between gap-3"><span className="tile-icon"><Dumbbell size={21} /></span><span className="tag">{exercise.level}</span></div>
    <div><p className="meta">{exercise.muscle_group} · {timed ? 'Timed' : 'Repetitions'}</p><h3>{exercise.name}</h3></div>
    <p className="muted">{exercise.description}</p>
    {exercise.sets !== undefined && <dl className="card-numbers">
      <div><dt>Sets</dt><dd>{exercise.sets}</dd></div>
      <div><dt>{timed ? 'Duration' : 'Reps'}</dt><dd>{timed ? exercise.duration_seconds + ' s' : exercise.reps}</dd></div>
      <div><dt>Rest</dt><dd>{exercise.rest_time} s</dd></div>
    </dl>}
    {children && <div className="card-actions">{children}</div>}
  </article>;
}
