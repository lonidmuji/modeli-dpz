import {useState} from 'react';
import {Pencil, Trash2, Plus} from 'lucide-react';
import {save, remove} from '../../lib/db';
import type {Service} from '../../types/database';
import type {Run, Ask} from '../ui';
export default function ServicesEditor({services, run, ask}: {services: Service[]; run: Run; ask: Ask}) {
  const [form, setForm] = useState<Partial<Service> | null>(null);
  return <div className="grid gap-3">
    {form ? <form className="glass grid gap-3 p-5" onSubmit={async e => { e.preventDefault(); if (await run(() => save('services', form), 'U ruajt.')) setForm(null); }}>
      <select className="field" aria-label="Lloji" value={form.kind ?? 'service'} onChange={e => setForm({...form, kind: e.target.value as Service['kind']})}><option value="service">Shërbim</option><option value="machine">Makineri</option></select>
      {(['title', 'summary', 'highlight', 'sort_order'] as const).map((k, i) => <label key={k}>{['Titulli', 'Përshkrimi', 'Specifikat', 'Renditja'][i]}<input className="field" required type={k === 'sort_order' ? 'number' : 'text'} value={form[k]} onChange={e => setForm({...form, [k]: k === 'sort_order' ? Number(e.target.value) : e.target.value})}/></label>)}
      <div className="flex gap-2"><button className="btn">Ruaj</button><button type="button" className="ghost" onClick={() => setForm(null)}>Anulo</button></div>
    </form> : <button className="btn justify-self-start" onClick={() => setForm({title: '', summary: '', highlight: '', sort_order: 10, kind: 'service'})}><Plus size={16}/>Shto</button>}
    {services.map(s => <div key={s.id} className="glass flex items-center gap-2 p-4"><span className="flex-1">{s.title}<small className="block text-birch/50">{s.kind === 'machine' ? 'Makineri' : 'Shërbim'}: {s.highlight}</small></span>
      <button className="ghost" aria-label="Ndrysho" onClick={() => setForm(s)}><Pencil size={16}/></button>
      <button className="ghost" aria-label="Fshi" onClick={() => ask(`Ta fshij "${s.title}"?`, () => run(() => remove('services', s.id), 'U fshi.'))}><Trash2 size={16}/></button></div>)}
  </div>;
}
