import {useEffect, useState, type FormEvent} from 'react';
import {Pencil, Trash2, Star, ArrowLeft, ArrowRight, Loader2, Upload} from 'lucide-react';
import {save, remove, upload, removeFiles, photosOf} from '../../lib/db';
import type {Project, Category} from '../../types/database';
import {formatError, type Run, type Ask, type Toast} from '../ui';
const empty: Partial<Project> = {title: '', category: 'Sportele & Zyra', description: '', material_specs: '', featured: false};
export default function ProjectsManager({projects, adding, run, ask, toast}: {projects: Project[]; adding: number; run: Run; ask: Ask; toast: Toast}) {
  const [form, setForm] = useState<Partial<Project> | null>(null);
  const [photos, setPhotos] = useState<string[]>([]), [added, setAdded] = useState<string[]>([]);
  const [progress, setProgress] = useState(''), [url, setUrl] = useState(''), [saving, setSaving] = useState(false);
  const busy = !!progress || saving;
  const open = (p: Partial<Project>) => { if (form) return toast('Ruajeni ose anuloni formularin e hapur.', false); setForm(p); setPhotos(photosOf(p)); };
  useEffect(() => { if (adding && !form) open(empty); }, [adding]);
  const close = (unused: string[]) => { removeFiles(unused).catch(error => toast(`Disa foto nuk u fshinë nga Storage: ${formatError(error)}`, false)); setForm(null); setPhotos([]); setAdded([]); setUrl(''); };
  async function addFiles(files: File[], replace?: string) {
    if (busy) return;
    for (const [n, file] of files.entries()) {
      setProgress(`Duke ngarkuar ${n + 1} nga ${files.length} (${(file.size / 1048576).toFixed(1)} MB)`);
      try {
        const r = await upload(file);
        setAdded(a => [...a, r.url]);
        setPhotos(x => replace ? x.map(u => u === replace ? r.url : u) : [...x, r.url]);
        toast(r.local ? 'Fotoja u shtua lokalisht (pa Storage).' : 'Fotoja u ngarkua.');
      } catch (error) { toast(formatError(error), false); }
    }
    setProgress('');
  }
  const move = (i: number, d: number) => setPhotos(x => { const y = [...x]; [y[i], y[i + d]] = [y[i + d], y[i]]; return y; });
  async function submit(e: FormEvent) {
    e.preventDefault();
    const unused = [...photosOf(form!), ...added].filter(u => !photos.includes(u));
    setSaving(true);
    if (await run(() => save('projects', {...form, image_url: photos[0] ?? '', gallery_urls: photos.slice(1)}), 'Projekti u ruajt.')) close(unused);
    setSaving(false);
  }
  return <div className="grid gap-3">
    {form && <form onSubmit={submit} className="glass grid gap-3 p-5">
      {(['title', 'description', 'material_specs'] as const).map((k, i) => <label key={k}>{['Titulli', 'Përshkrimi', 'Materialet'][i]}<input className="field" required value={form[k]} onChange={e => setForm({...form, [k]: e.target.value})}/></label>)}
      <select className="field" aria-label="Kategoria" value={form.category} onChange={e => setForm({...form, category: e.target.value as Category})}>{['Sportele & Zyra', 'Përpunim Iverice', 'Makineri'].map(c => <option key={c}>{c}</option>)}</select>
      <label className="grid cursor-pointer place-items-center gap-2 rounded-lg border-2 border-dashed border-white/20 p-6 text-center hover:border-oak" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles([...e.dataTransfer.files]); }}>
        {progress ? <><Loader2 className="animate-spin"/>{progress}</> : <><Upload/>Tërhiqni fotot këtu ose klikoni (JPG, PNG, WEBP, deri 5 MB)</>}
        <input type="file" multiple disabled={busy} accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => { addFiles([...e.target.files!]); e.target.value = ''; }}/>
      </label>
      <div className="flex gap-2"><input className="field" type="url" placeholder="Ose ngjitni URL të fotos" value={url} onChange={e => setUrl(e.target.value)}/><button type="button" className="ghost" onClick={() => { if (/^https?:\/\//.test(url)) { setPhotos(x => [...new Set([...x, url])]); setUrl(''); } else toast('URL e pavlefshme.', false); }}>Shto</button></div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">{photos.map((u, i) => <li key={u} className="rounded-md bg-coal p-2">
        <img src={u} alt={`Foto ${i + 1}`} className="h-28 w-full rounded object-cover"/>{i === 0 && <p className="text-sm text-oak">Kopertina</p>}
        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm">
          <button type="button" disabled={busy || i === 0} aria-label="Lëviz majtas" className="disabled:opacity-30" onClick={() => move(i, -1)}><ArrowLeft size={16}/></button>
          <button type="button" disabled={busy || i === photos.length - 1} aria-label="Lëviz djathtas" className="disabled:opacity-30" onClick={() => move(i, 1)}><ArrowRight size={16}/></button>
          <label className="cursor-pointer underline">Zëvendëso<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={e => { addFiles([...e.target.files!], u); e.target.value = ''; }}/></label>
          <button type="button" disabled={busy} aria-label="Hiq foton" onClick={() => ask('Ta heq këtë foto? Ndryshimi vlen pasi të ruani.', () => { setPhotos(x => x.filter(v => v !== u)); toast('Fotoja u hoq. Klikoni Ruaj.'); })}><Trash2 size={16}/></button>
        </div></li>)}</ul>
      <div className="flex gap-2"><button className="btn" disabled={busy}>{saving ? 'Duke ruajtur…' : 'Ruaj'}</button><button type="button" className="ghost" disabled={busy} onClick={() => close(added)}>Anulo</button></div>
    </form>}
    {projects.map(p => <div key={p.id} className="glass flex items-center gap-2 p-3">
      {photosOf(p)[0] && <img src={photosOf(p)[0]} alt="" className="h-12 w-12 rounded object-cover"/>}
      <span className="min-w-0 flex-1">{p.title}<small className="block text-birch/50">{p.category}, {photosOf(p).length} foto</small></span>
      <button className="ghost" aria-label="Veço" aria-pressed={p.featured} onClick={() => run(() => save('projects', {id: p.id, featured: !p.featured}), p.featured ? 'U hoq nga të veçuarat.' : 'Projekti u veçua.')}><Star size={16} className={p.featured ? 'fill-oak text-oak' : ''}/></button>
      <button className="ghost" aria-label="Ndrysho" onClick={() => open(p)}><Pencil size={16}/></button>
      <button className="ghost" aria-label="Fshi" onClick={() => form ? toast('Mbyllni formularin para fshirjes.', false) : ask(`Ta fshij "${p.title}" me gjithë fotot?`, () => run(async () => { await remove('projects', p.id); await removeFiles(photosOf(p)); }, 'Projekti u fshi.'))}><Trash2 size={16}/></button>
    </div>)}
  </div>;
}
