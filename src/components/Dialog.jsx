import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function Dialog({ title, close, busy = false, children }) {
  const dialog = useRef(null);
  const headingId = useId();
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return <dialog ref={dialog} className="dialog" aria-labelledby={headingId} onCancel={event => {
    event.preventDefault();
    if (!busy) close();
  }}>
    <div className="dialog-top"><h2 id={headingId}>{title}</h2><button type="button" className="icon-button" aria-label="Close" onClick={close} disabled={busy}><X size={20} /></button></div>
    {children}
  </dialog>;
}
