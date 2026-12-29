import {useState} from 'react';
import {Phone, MessageCircle, Trash2} from 'lucide-react';
import {save, remove} from '../../lib/db';
import type {QuoteRequest, Status} from '../../types/database';
import type {Run, Ask} from '../ui';
const statuses: Record<Status, string> = {new: 'E re', in_review: 'Në shqyrtim', quoted: 'Me ofertë', done: 'E përfunduar'};
const options = Object.entries(statuses).map(([v, l]) => <option key={v} value={v}>{l}</option>);
// 044... -> 38344...
const wa = (phone: string) => { const d = phone.replace(/\D/g, ''); return d.startsWith('00') ? d.slice(2) : d.startsWith('0') ? '383' + d.slice(1) : d; };
export default function QuotesInbox({quotes, run, ask}: {quotes: QuoteRequest[]; run: Run; ask: Ask}) {
  const [filter, setFilter] = useState('all'), [search, setSearch] = useState('');
  const shown = quotes.filter(q => (filter === 'all' || q.status === filter) && `${q.client_name} ${q.phone} ${q.email} ${q.service_type} ${q.message}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="grid gap-3">
    <div className="flex flex-wrap gap-2"><input className="field max-w-sm" type="search" placeholder="Kërko emër, telefon, mesazh" aria-label="Kërko" value={search} onChange={e => setSearch(e.target.value)}/><select className="field max-w-xs" aria-label="Filtro" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">Të gjitha</option>{options}</select></div>
    {!shown.length && <p>Nuk ka kërkesa për këtë kërkim.</p>}
    {shown.map(q => <article key={q.id} className="glass p-4"><h3 className="text-xl">{q.client_name}: {q.service_type}</h3>
      <p className="text-sm text-birch/60">{new Date(q.created_at).toLocaleString('de-DE')} | {q.phone} {q.email}</p><p className="my-3 whitespace-pre-wrap break-words">{q.message}</p>
      <div className="flex flex-wrap gap-2"><select className="field max-w-[11rem]" aria-label="Statusi" value={q.status} onChange={e => run(() => save('quote_requests', {id: q.id, status: e.target.value as Status}), 'Statusi u ndryshua.')}>{options}</select>
        <a className="ghost" href={'tel:' + q.phone.replace(/[^\d+]/g, '')}><Phone size={16}/>Thirr</a>
        <a className="ghost" href={'https://wa.me/' + wa(q.phone)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/>WhatsApp</a>
        <button className="ghost" aria-label="Fshi" onClick={() => ask(`Ta fshij kërkesën e ${q.client_name}?`, () => run(() => remove('quote_requests', q.id), 'Kërkesa u fshi.'))}><Trash2 size={16}/></button></div></article>)}
  </div>;
}
