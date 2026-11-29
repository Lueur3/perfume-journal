import { useCallback, useEffect, useRef } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router';
import type { Blocker } from 'react-router';

export function useFormNavigation(dirty: boolean, saving: boolean) {
  const allowed = useRef(false);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    if (allowed.current) { allowed.current = false; return false; }
    return (dirty || saving) && (currentLocation.pathname !== nextLocation.pathname
      || currentLocation.search !== nextLocation.search);
  });
  useBeforeUnload(useCallback((event) => {
    if (dirty || saving) { event.preventDefault(); event.returnValue = ''; }
  }, [dirty, saving]));
  useEffect(() => {
    if (blocker.state === 'blocked' && !dirty && !saving) blocker.proceed();
  }, [blocker, dirty, saving]);
  return { blocker, allowNextNavigation: () => { allowed.current = true; } };
}

export function FormNavigation({ blocker, saving }: { blocker: Blocker; saving: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (blocker.state === 'blocked' && !dialog.current?.open) dialog.current?.showModal();
    else if (blocker.state !== 'blocked' && dialog.current?.open) dialog.current.close();
  }, [blocker.state]);

  return <dialog ref={dialog} className="leave-dialog" aria-labelledby="leave-title" onCancel={(event) => {
    event.preventDefault();
    if (blocker.state === 'blocked') blocker.reset();
  }}>
    <h2 id="leave-title">{saving ? 'Saving your changes' : 'Leave this unfinished page?'}</h2>
    <p>{saving ? 'Please wait until the save has finished.' : 'Your unsaved changes will be lost if you leave.'}</p>
    <div className="form-actions">
      <button className="button primary" type="button" onClick={() => {
        if (blocker.state === 'blocked') blocker.reset();
      }}>Keep editing</button>
      {!saving && <button className="button" type="button" onClick={() => {
        if (blocker.state === 'blocked') blocker.proceed();
      }}>Discard changes</button>}
    </div>
  </dialog>;
}
