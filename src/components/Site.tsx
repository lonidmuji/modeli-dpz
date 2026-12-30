import {useEffect, useState} from 'react';
import {Menu, X, Phone, Mail, MapPin, Clock, Layers} from 'lucide-react';
import {list, photosOf} from '../lib/db';
import Lightbox from './Lightbox';
import {formatError} from './ui';
import type {Project, Service} from '../types/database';
import QuoteForm from './QuoteForm';
const nav = [['Kryefaqja','top'],['Shërbimet','sherbimet'],['Projektet','projektet'],['Makineritë','makinerite'],['Kontakt','kontakt']];
const filters = ['Të gjitha','Sportele & Zyra','Përpunim Iverice','Makineri'];
const steps = [['Konsultimi','Dakordohemi për masat, materialin dhe përdorimin.'],['Optimizimi','Pjesët renditen në fletë për të ulur mbetjet.'],['Prerja dhe përpunimi','Sharra digjitale pret, makineritë përgatisin bagllamat.'],['Montimi','Montim preciz në vendin tuaj dhe kontroll i përfundimit.']];
export default function Site() {
  const [open, setOpen] = useState(false), [filter, setFilter] = useState(filters[0]);
  const [projects, setProjects] = useState<Project[]>([]), [services, setServices] = useState<Service[]>([]), [error, setError] = useState('');
  const [viewing, setViewing] = useState<Project | null>(null);
  useEffect(() => { Promise.all([list('projects'), list('services')]).then(([p, s]) => { setProjects(p); setServices(s); }).catch(error => setError(`Të dhënat nuk u ngarkuan: ${formatError(error)}`)); }, []);
  const shown = projects.filter(p => filter === filters[0] || p.category === filter).sort((a, b) => +b.featured - +a.featured);
  const links = <>{nav.map(([l, h]) => <a key={h} href={'#' + h} onClick={() => setOpen(false)} className="hover:text-oak">{l}</a>)}</>;
  return <div id="top">
    <header className="sticky top-0 z-20 border-b border-white/10 bg-coal/80 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between">
        <a href="#top" className="font-display text-2xl font-bold">Modeli<span className="text-sm font-normal"> Sh.p.k</span></a>
        <nav className="hidden items-center gap-7 md:flex">{links}</nav>
        <button className="md:hidden" aria-label="Menyja" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      </div>
      {open && <nav className="wrap flex flex-col items-start gap-4 pb-5 md:hidden">{links}</nav>}
    </header>
    <section className="wrap grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
      <div>
        <h1 className="text-4xl font-bold leading-tight sm:text-6xl">Punim profesional, montim preciz dhe përfundim cilësor.</h1>
        <p className="mt-5 max-w-lg text-lg text-birch/70">Mobilje me porosi dhe përpunim druri në Gjilan, për zyra, sportele dhe punishte.</p>
        <div className="mt-8 flex flex-wrap gap-3"><a className="btn" href="#kontakt">Kërko Ofertë</a><a className="ghost" href="#projektet">Shiko Projektet</a></div>
      </div>
      <figure aria-hidden className="glass p-3">
        <div className="grid h-80 grid-cols-6 grid-rows-6 gap-1 text-sm text-coal">
          {['col-span-4 row-span-3 bg-oak','col-span-2 row-span-4 bg-oak/80','col-span-2 row-span-3 bg-birch/90','col-span-2 row-span-3 bg-oak/60','col-span-2 row-span-2 bg-birch/70'].map((c, i) =>
            <div key={i} className={'rounded-sm p-2 font-semibold transition hover:brightness-110 ' + c}>{['Tavolina','Anësorja','Sirtari','Rafti','Dera'][i]}</div>)}
        </div>
        <figcaption className="pt-3 text-sm text-birch/60">Plan prerjeje ilustrues: një fletë, pjesë të renditura me kujdes.</figcaption>
      </figure>
    </section>
    <div className="border-y border-white/10 bg-slab"><dl className="wrap grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
      {[['MDF 36mm','Sipërfaqe të qëndrueshme'],['Çelik inox','Mbajtëse tavoline'],['Optimizer','Prerje digjitale'],['Tolerancë minimale','Përpunim për bagllamë']].map(([a, b]) => <div key={a}><dt className="font-display text-2xl text-oak">{a}</dt><dd className="text-birch/60">{b}</dd></div>)}
    </dl></div>
    <section id="sherbimet" className="wrap py-20"><h2 className="mb-8 text-3xl font-bold">Shërbimet</h2>
      {services.filter(s => s.kind !== 'machine').map(s => <article key={s.id} className="grid gap-2 border-t border-white/10 py-6 md:grid-cols-3"><h3 className="text-xl">{s.title}</h3><p className="text-birch/70">{s.summary}</p><p className="text-oak md:text-right">{s.highlight}</p></article>)}
    </section>
    <section id="projektet" className="wrap py-10"><h2 className="text-3xl font-bold">Projektet</h2>
      <div className="my-6 flex flex-wrap gap-2">{filters.map(f => <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)} className={f === filter ? 'btn !py-2' : 'ghost'}>{f}</button>)}</div>
      {error && <p role="alert">{error}</p>}
      {!error && !shown.length && <p className="text-birch/60">Ende nuk ka projekte në këtë kategori.</p>}
      <div className="grid gap-6 md:grid-cols-2">{shown.map(p => <article key={p.id} className={'glass group overflow-hidden ' + (p.featured ? 'md:col-span-2' : '')}>
        <button type="button" onClick={() => setViewing(p)} aria-label={'Hap galerinë: ' + p.title} className="relative block h-60 w-full overflow-hidden bg-slab">{photosOf(p).length > 1 && <span className="absolute bottom-3 right-3 z-10 rounded bg-coal/80 px-2 py-1 text-sm">{photosOf(p).length} foto</span>}{photosOf(p)[0] ? <img src={photosOf(p)[0]} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/> : <div className="grid h-full place-items-center text-oak"><Layers size={48}/></div>}</button>
        <div className="p-6"><h3 className="text-2xl">{p.title}</h3><p className="mt-2 text-birch/70">{p.description}</p><p className="mt-3 text-sm text-oak">{p.material_specs}</p></div>
      </article>)}</div>
    </section>
    <section id="makinerite" className="wrap py-20"><h2 className="text-3xl font-bold">Makineritë dhe procesi</h2>
      <p className="mt-3 max-w-2xl text-birch/70">Sharrë digjitale me optimizer (PANHANS / Eurostar) dhe makineri industriale për përpunimin e ivericës.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">{services.filter(s => s.kind === 'machine').map(s => <article key={s.id} className="glass p-5"><h3 className="text-xl">{s.title}</h3><p className="mt-2 text-birch/70">{s.summary}</p><p className="mt-2 text-sm text-oak">{s.highlight}</p></article>)}</div>
      <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([a, b], i) => <li key={a} className="border-t-2 border-oak pt-4"><span className="font-display text-oak">{i + 1}</span><h3 className="text-xl">{a}</h3><p className="mt-2 text-birch/60">{b}</p></li>)}</ol>
    </section>
    <section id="kontakt" className="wrap grid gap-10 py-10 lg:grid-cols-2"><div><h2 className="text-3xl font-bold">Kërko Ofertë</h2><p className="mt-3 text-birch/70">Na tregoni çfarë ju duhet, me masat nëse i keni.</p></div><QuoteForm services={services.filter(s => s.kind !== 'machine')}/></section>
    <footer className="mt-16 border-t border-white/10 bg-slab py-10"><div className="wrap grid gap-4 md:grid-cols-2">
      <p className="flex gap-2"><MapPin className="text-oak"/>Rr. Shyt Mareci - Qarkore, Gjilan, Kosovo, 60000</p>
      <a className="flex gap-2" href="tel:+38344212545"><Phone className="text-oak"/>044 212 545 (+383 44 212 545)</a>
      <a className="flex gap-2" href="mailto:modelidpz@gmail.com"><Mail className="text-oak"/>modelidpz@gmail.com</a>
      <p className="flex gap-2"><Clock className="text-oak"/>E hënë–E shtunë, 08:00–17:00</p>
    </div>
      <div className="wrap mt-8 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-5 text-sm text-birch/50"><span>© {new Date().getFullYear()} Modeli Sh.p.k</span>
        <a href="https://orto-web.lovable.app" target="_blank" rel="noopener noreferrer" className="transition hover:text-oak">Powered by Orto Web</a></div>
    </footer>
    {viewing && <Lightbox project={viewing} onClose={() => setViewing(null)}/>}
  </div>;
}
