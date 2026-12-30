import {supabase} from './supabase';
import type {Tables, Project, Service} from '../types/database';
const now = new Date().toISOString();
const p = (id: string, title: string, category: Project['category'], description: string, material_specs: string, featured = false): Project =>
  ({id, title, category, description, material_specs, featured, image_url: '', created_at: now});
const s = (id: string, title: string, summary: string, highlight: string, sort_order: number): Service => ({id, title, summary, highlight, sort_order});
const seed: {[K in keyof Tables]: Tables[K][]} = {
  projects: [
    p('p1','Sportelet për Posta e Kosovës','Sportele & Zyra','Sportele pune me mbajtëse tavoline dhe sirtarë lëvizës.','MDF 36mm, MDF i plastifikuar, mbajtëse çeliku inox, sirtarë me rrota',true),
    p('p2','Prerje e ivericave me optimizer','Makineri','Prerje me sharrë digjitale dhe planifikim të fletës.','PANHANS / Eurostar'),
    p('p3','Përpunim për bagllamë','Përpunim Iverice','Përpunim industrial i ivericës për montim të saktë.','Tolerancë minimale')],
  services: [
    s('s1','Sportele dhe mobilje zyre','Prodhim dhe montim sipas hapësirës suaj.','MDF 36mm & inox',1),
    s('s2','Prerje e ivericave','Sharrë digjitale me optimizer për shfrytëzim të mirë të fletës.','PANHANS / Eurostar',2),
    s('s3','Përpunim për bagllamë','Makineri industriale për vrima dhe pozicione të sakta.','Tolerancë minimale',3),
    {...s('s4','Sharrë digjitale me optimizer','Prerje e ivericave sipas planit të optimizuar.','PANHANS / Eurostar',4), kind: 'machine' as const}],
  quote_requests: []
};
type T = keyof Tables;
const read = <K extends T>(t: K): Tables[K][] => {
  try { const v = localStorage.getItem('modeli_' + t); if (v) return JSON.parse(v); } catch { /* seed */ }
  return seed[t];
};
const write = <K extends T>(t: K, rows: Tables[K][]) => {
  try { localStorage.setItem('modeli_' + t, JSON.stringify(rows)); } catch { throw new Error('Ruajtja dështoi: memoria e shfletuesit është plot ose e bllokuar.'); }
};
export async function list<K extends T>(t: K): Promise<Tables[K][]> {
  if (!supabase) return [...read(t)].sort((a: any, b: any) => t === 'services' ? a.sort_order - b.sort_order : b.created_at.localeCompare(a.created_at));
  try {
    const {data, error} = await supabase.from(t).select('*').order(t === 'services' ? 'sort_order' : 'created_at', {ascending: t === 'services'});
    if (error) throw error;
    return data as Tables[K][];
  } catch (error) {
    console.error(`[Supabase] Read failed for ${t}.`, error);
    throw error;
  }
}
export async function save<K extends T>(t: K, row: Partial<Tables[K]> & {id?: string}) {
  const {id, ...body} = row;
  if (!supabase) {
    const rows = read(t);
    write(t, id ? rows.map(r => r.id === id ? {...r, ...body} : r)
      : [{...body, id: Date.now() + '-' + Math.random().toString(36).slice(2), created_at: new Date().toISOString()} as unknown as Tables[K], ...rows]);
    return;
  }
  // Pa .select() te insert: vizitorët nuk kanë të drejtë leximi mbi kërkesat
  try {
    if (!id) {
      const {error} = await supabase.from(t).insert(body as any);
      if (error) throw error;
      return;
    }
    const {data, error} = await supabase.from(t).update(body as any).eq('id', id).select('id');
    if (error) throw error;
    if (!data.length) throw new Error('Nuk u gjet asnjë rresht për ndryshim; kontrolloni politikat e Supabase.');
  } catch (error) {
    console.error(`[Supabase] Save failed for ${t}.`, error);
    throw error;
  }
}
export async function remove(t: T, id: string) {
  if (!supabase) return write(t, read(t).filter(r => r.id !== id));
  try {
    const {data, error} = await supabase.from(t).delete().eq('id', id).select('id');
    if (error) throw error;
    if (!data.length) throw new Error('Nuk u gjet asnjë rresht për fshirje; kontrolloni politikat e Supabase.');
  } catch (error) {
    console.error(`[Supabase] Delete failed for ${t}.`, error);
    throw error;
  }
}
export const photosOf = (p: Partial<Project>) => [p.image_url, ...(p.gallery_urls ?? [])].filter(Boolean) as string[];
const BUCKET = 'project-images';
// Zvogëlon foton që të nxërë në localStorage
async function toDataUrl(file: File) {
  const img = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', 0.75);
}
export async function upload(file: File): Promise<{url: string; local: boolean}> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error(`${file.name}: lejohen vetëm JPG, PNG, WEBP.`);
  if (file.size > 5 * 1024 * 1024) throw new Error(`${file.name}: më e madhe se 5 MB.`);
  if (supabase) {
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${file.type.split('/')[1]}`;
    let error;
    try {
      ({error} = await supabase.storage.from(BUCKET).upload(path, file));
    } catch (error) {
      console.error(`[Supabase] Storage upload failed for ${BUCKET}.`, error);
      throw error;
    }
    if (!error) return {url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl, local: false};
    if (!/bucket not found/i.test(error.message)) {
      console.error(`[Supabase] Storage upload failed for ${BUCKET}.`, error);
      throw error;
    }
  }
  return {url: await toDataUrl(file), local: true};
}
export async function removeFiles(urls: string[]) {
  const paths = urls.filter(u => u.includes(`/${BUCKET}/`)).map(u => u.split(`/${BUCKET}/`)[1]);
  if (!supabase || !paths.length) return;
  try {
    const {error} = await supabase.storage.from(BUCKET).remove(paths);
    if (error) throw error;
  } catch (error) {
    console.error(`[Supabase] Storage delete failed for ${BUCKET}.`, error);
    throw error;
  }
}
