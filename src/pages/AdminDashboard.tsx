import {useEffect, useState, type FormEvent} from 'react';
import {LogOut, Plus} from 'lucide-react';
import {supabase} from '../lib/supabase';
import {list, photosOf} from '../lib/db';
import {useFeedback} from '../components/ui';
import ProjectsManager from '../components/admin/ProjectsManager';
import QuotesInbox from '../components/admin/QuotesInbox';
import ServicesEditor from '../components/admin/ServicesEditor';
import type {Project, QuoteRequest, Service} from '../types/database';
// Fjalëkalimi demo vlen vetëm pa Supabase. Në build prodhimi pa env, hyrja mbetet e mbyllur.
const demoPass = import.meta.env.VITE_DEMO_ADMIN_PASSWORD || (import.meta.env.DEV ? 'modeli-demo' : '');
export default function AdminDashboard() {
  const [authed, setAuthed] = useState(false), [msg, setMsg] = useState('');
  useEffect(() => {
    if (!supabase) return;
    const check = async (has: boolean) => {
      if (!has) return setAuthed(false);
      const {data} = await supabase!.rpc('is_admin');
      setAuthed(data === true); if (data !== true) setMsg('Kjo llogari nuk është admin.');
    };
    supabase.auth.getSession().then(({data}) => check(!!data.session));
    const {data} = supabase.auth.onAuthStateChange((_e, s) => { setTimeout(() => check(!!s), 0); });
    return () => data.subscription.unsubscribe();
  }, []);
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), password = String(f.get('password'));
    setMsg('');
    if (supabase) { const {error} = await supabase.auth.signInWithPassword({email: String(f.get('email')), password}); if (error) setMsg('Email ose fjalëkalim i gabuar.'); }
    else if (demoPass && password === demoPass) setAuthed(true);
    else setMsg('Fjalëkalim i gabuar ose hyrja demo nuk është konfiguruar.');
  }
  if (!authed) return <form onSubmit={login} className="glass mx-auto mt-24 grid max-w-sm gap-3 p-6">
    <h1 className="text-2xl font-bold">Hyrje në panel</h1>
    {supabase ? <input className="field" name="email" type="email" required placeholder="Email"/> : <p className="text-sm text-oak">Modaliteti demo: të dhënat ruhen vetëm në këtë shfletues.{import.meta.env.DEV && !import.meta.env.VITE_DEMO_ADMIN_PASSWORD && ' Fjalëkalimi: modeli-demo'}</p>}
    <input className="field" name="password" type="password" required placeholder="Fjalëkalimi"/>
    <button className="btn">Hyr</button><p role="alert">{msg}</p>
    {supabase && <button type="button" className="underline" onClick={() => supabase!.auth.signOut()}>Dil nga llogaria</button>}
    <a href="/" className="text-center underline">Kthehu në faqe</a>
  </form>;
  return <Dashboard logout={() => { supabase?.auth.signOut(); setAuthed(false); }}/>;
}
function Dashboard({logout}: {logout: () => void}) {
  const [projects, setProjects] = useState<Project[]>([]), [quotes, setQuotes] = useState<QuoteRequest[]>([]), [services, setServices] = useState<Service[]>([]);
  const [tab, setTab] = useState('Projektet'), [adding, setAdding] = useState(0);
  const load = async () => { const [p, q, s] = await Promise.all([list('projects'), list('quote_requests'), list('services')]); setProjects(p); setQuotes(q); setServices(s); };
  const {run, ask, toast, view} = useFeedback(load);
  useEffect(() => { load().catch(() => toast('Të dhënat nuk u ngarkuan.', false)); }, []);
  const kpis = [['Projekte gjithsej', projects.length], ['Kërkesa të reja', quotes.filter(q => q.status === 'new').length], ['Projekte të veçuara', projects.filter(p => p.featured).length], ['Foto të ngarkuara', projects.reduce((n, p) => n + photosOf(p).length, 0)]];
  return <main className="wrap py-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">Paneli Modeli</h1><div className="flex gap-2"><a className="ghost" href="/">Faqja</a><button className="ghost" onClick={logout}><LogOut size={16}/>Dil</button></div></div>
    <div className="my-6 grid grid-cols-2 gap-4 lg:grid-cols-4">{kpis.map(([l, n]) => <div key={l} className="glass p-5"><p className="text-birch/60">{l}</p><p className="font-display text-4xl text-oak">{n}</p></div>)}</div>
    <div className="mb-6 flex flex-wrap gap-2"><button className="btn" onClick={() => { setTab('Projektet'); setAdding(n => n + 1); }}><Plus size={16}/>Shto projekt</button><button className="ghost" onClick={() => setTab('Kërkesat')}>Shiko kërkesat</button></div>
    <div className="mb-5 flex gap-4 border-b border-white/10">{['Projektet', 'Kërkesat', 'Shërbimet'].map(t => <button key={t} aria-pressed={t === tab} className={'pb-2 ' + (t === tab ? 'border-b-2 border-oak text-oak' : '')} onClick={() => setTab(t)}>{t === 'Shërbimet' ? 'Shërbimet & Makinat' : t}</button>)}</div>
    <div hidden={tab !== 'Projektet'}><ProjectsManager projects={projects} adding={adding} run={run} ask={ask} toast={toast}/></div>
    {tab === 'Kërkesat' && <QuotesInbox quotes={quotes} run={run} ask={ask}/>}
    {tab === 'Shërbimet' && <ServicesEditor services={services} run={run} ask={ask}/>}
    {view}
  </main>;
}
