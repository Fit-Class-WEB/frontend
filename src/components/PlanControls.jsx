import { Plus, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import Dialog from './Dialog';

export function PlanControls({ plans, idKey, type, open, create, disabled = false }) {
  const plan = plans.detail.data;
  const busy = plans.busy || disabled;
  return <section className="card plan-controls">
    {plans.list.data?.length > 0 && <label>Saved {type} plans<select value={plan?.[idKey] ?? plans.list.data[0][idKey]}
      onChange={event => plans.choose(event.target.value)} disabled={busy}>
      {plans.list.data.map(saved => <option key={saved[idKey]} value={saved[idKey]}>{saved.plan_name}</option>)}
    </select></label>}
    <div className="flex flex-wrap gap-2">
      <button type="button" className="button primary" onClick={create} disabled={busy}><Plus size={17} />Generate New Plan</button>
      {plan && <>
        <button type="button" className="button" onClick={() => open('rename')} disabled={busy}><Pencil size={16} />Rename Plan</button>
        <button type="button" className="button" onClick={() => open('regenerate')} disabled={busy}><RotateCcw size={16} />Regenerate</button>
        <button type="button" className="button danger" onClick={() => open('delete')} disabled={busy}><Trash2 size={16} />Delete Plan</button>
      </>}
    </div>
  </section>;
}

export function PlanStatus({ plans, type, hasDialog }) {
  const error = plans.list.error || plans.detail.error || (!hasDialog && plans.notice.error);
  return <>
    {error && <p className="notice error" role="alert">{error}</p>}
    {plans.notice.message && <p className="notice" role="status">{plans.notice.message}</p>}
    {(plans.list.loading || plans.detail.loading) && <p className="notice" role="status">Loading {type} plans…</p>}
    {plans.list.data?.length === 0 && <p className="notice">You have no saved {type} plans. Generate one to see your week.</p>}
  </>;
}

export function PlanDialog({ kind, plan, type, busy, error, close, submit, children }) {
  const titles = { rename: 'Rename plan', delete: 'Delete plan', regenerate: 'Regenerate plan', create: 'Generate ' + type + ' plan' };
  const action = { rename: 'Save name', delete: 'Delete plan', regenerate: 'Regenerate plan', create: 'Generate plan' };
  return <Dialog title={titles[kind]} close={close} busy={busy}>
    <form className="stack" onSubmit={event => {
      event.preventDefault();
      submit(Object.fromEntries(new FormData(event.currentTarget)));
    }}>
      {kind === 'rename' && <label>Plan name<input name="plan_name" defaultValue={plan.plan_name} maxLength={100} required /></label>}
      {kind === 'delete' && <p>Delete “{plan.plan_name}” and all of its scheduled {type === 'meal' ? 'meals' : 'exercises'}?</p>}
      {kind === 'regenerate' && <p>Replace the schedule in “{plan.plan_name}”?</p>}
      {children}
      {error && <p className="notice error" role="alert">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="button" onClick={close} disabled={busy}>Cancel</button>
        <button className={'button ' + (kind === 'delete' ? 'primary-danger' : 'primary')} disabled={busy}>{busy ? 'Please wait…' : action[kind]}</button>
      </div>
    </form>
  </Dialog>;
}
