import { levels } from '../services/display';

export function PersonalFields({ values, update }) {
  function changeUnits(units) {
    if (units === values.units) return;
    const toImperial = units === 'imperial';
    const convert = (value, factor) => value === '' ? '' : (Number(value) * factor).toFixed(2);
    update({
      units,
      height: convert(values.height, toImperial ? 1 / 2.54 : 2.54),
      weight: convert(values.weight, toImperial ? 1 / 0.45359237 : 0.45359237),
      target_weight: convert(values.target_weight, toImperial ? 1 / 0.45359237 : 0.45359237),
    });
  }

  const metric = values.units === 'metric';
  return <div className="field-grid">
    <label>Units<select value={values.units} onChange={event => changeUnits(event.target.value)}>
      <option value="metric">Metric (cm and kg)</option><option value="imperial">Imperial (in and lb)</option>
    </select></label>
    <label>Age<input type="number" min="18" max="150" value={values.age} onChange={event => update({ age: event.target.value })} required /></label>
    {[['height', 'Height', metric ? 'cm' : 'in'], ['weight', 'Current weight', metric ? 'kg' : 'lb'],
      ['target_weight', 'Target weight', metric ? 'kg' : 'lb']].map(([key, label, unit]) =>
      <label key={key}>{label} ({unit})<input type="number" step="0.01" min="0.01" value={values[key]}
        onChange={event => update({ [key]: event.target.value })} required /></label>)}
  </div>;
}

export function FrequencyField({ value, change }) {
  return <label>Workout days per week<select value={value} onChange={event => change(event.target.value)} required>
    <option value="">Choose a frequency</option>
    {[1, 2, 3, 4, 5, 6, 7].map(days => <option key={days} value={days}>{days} {days === 1 ? 'day' : 'days'}</option>)}
  </select></label>;
}

export function ExperienceField({ value, change }) {
  return <label>Experience level<select value={value} onChange={event => change(event.target.value)} required>
    <option value="">Choose an experience level</option>
    {levels.map(level => <option key={level}>{level}</option>)}
  </select></label>;
}
