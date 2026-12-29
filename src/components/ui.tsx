import {useEffect, useRef, useState, type ReactNode} from 'react';
export function Modal({children, onClose, wide}: {children: ReactNode; onClose: () => void; wide?: boolean}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return <dialog ref={ref} onClose={onClose} className={'w-[92vw] rounded-xl border border-white/10 bg-slab p-5 text-birch backdrop:bg-black/80 ' + (wide ? 'max-w-4xl' : 'max-w-sm')}>{children}</dialog>;
}
export type Run = (job: () => Promise<unknown>, ok: string) => Promise<boolean>;
export type Ask = (question: string, yes: () => void) => void;
export type Toast = (text: string, ok?: boolean) => void;
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
export function formatError(error: unknown): string {
  if (typeof error === 'string') return error;
  if (isRecord(error)) {
    const parts = [error.message, error.details, error.hint].filter((part): part is string => typeof part === 'string' && !!part.trim());
    if (typeof error.code === 'string' && error.code) parts.push(`Code: ${error.code}`);
    if (parts.length) return parts.join(' — ');
  }
  return error instanceof Error && error.message ? error.message : 'Veprimi dështoi.';
}
export function useFeedback(reload: () => Promise<void>) {
  const [toasts, setToasts] = useState<{id: number; text: string; ok: boolean}[]>([]);
  const [confirm, setConfirm] = useState<{question: string; yes: () => void} | null>(null);
  const toast: Toast = (text, ok = true) => {
    const id = Math.random();
    setToasts(t => [...t, {id, text, ok}]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500);
  };
  const run: Run = async (job, ok) => {
    try {
      await job();
      toast(ok);
      await reload().catch(error => toast(`Ndryshimet u ruajtën, por të dhënat nuk u rifreskuan: ${formatError(error)}`, false));
      return true;
    } catch (error) {
      toast(formatError(error), false);
      return false;
    }
  };
  const ask: Ask = (question, yes) => setConfirm({question, yes});
  const view = <>
    {confirm && <Modal onClose={() => setConfirm(null)}><p className="mb-4">{confirm.question}</p><div className="flex justify-end gap-2"><button className="ghost" onClick={() => setConfirm(null)}>Anulo</button><button className="btn" onClick={() => { confirm.yes(); setConfirm(null); }}>Fshi</button></div></Modal>}
    <div role="status" className="fixed bottom-4 right-4 z-50 grid max-w-xs gap-2">{toasts.map(t => <p key={t.id} className={'rounded-md border-l-4 bg-slab p-3 shadow-lg ' + (t.ok ? 'border-oak' : 'border-red-400')}>{t.text}</p>)}</div>
  </>;
  return {run, ask, toast, view};
}
