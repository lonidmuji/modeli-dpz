import {useState, type FormEvent} from 'react';
import {save} from '../lib/db';
import {formatError, useFeedback} from './ui';
import type {Service} from '../types/database';
export default function QuoteForm({services}: {services: Service[]}) {
  const [state, setState] = useState<'idle' | 'busy' | 'ok' | 'fail'>('idle');
  const {toast, view} = useFeedback(async () => {});
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, v = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState('busy');
    try { await save('quote_requests', {...v, status: 'new'}); form.reset(); setState('ok'); }
    catch (error) { toast(`Dërgimi dështoi: ${formatError(error)}`, false); setState('fail'); }
  }
  return <>
  <form onSubmit={submit} className="glass grid gap-3 p-6">
    <input className="field" name="client_name" required maxLength={100} placeholder="Emri dhe mbiemri" aria-label="Emri"/>
    <input className="field" name="phone" type="tel" required maxLength={30} placeholder="Telefoni" aria-label="Telefoni"/>
    <input className="field" name="email" type="email" maxLength={120} placeholder="Email (opsional)" aria-label="Email"/>
    <select className="field" name="service_type" aria-label="Shërbimi">{services.map(s => <option key={s.id}>{s.title}</option>)}<option>Tjetër</option></select>
    <textarea className="field" name="message" required maxLength={2000} rows={4} placeholder="Përshkrimi i punës" aria-label="Mesazhi"/>
    <button className="btn" disabled={state === 'busy'}>{state === 'busy' ? 'Duke dërguar…' : 'Dërgo kërkesën'}</button>
    <p role="status">{state === 'ok' ? 'Kërkesa u dërgua.' : state === 'fail' ? 'Dërgimi dështoi. Na telefononi në 044 212 545.' : ''}</p>
  </form>
  {view}
  </>;
}
