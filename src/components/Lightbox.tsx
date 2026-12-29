import {useState} from 'react';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import {Modal} from './ui';
import {photosOf} from '../lib/db';
import type {Project} from '../types/database';
export default function Lightbox({project, onClose}: {project: Project; onClose: () => void}) {
  const photos = photosOf(project), [i, setI] = useState(0);
  const go = (d: number) => photos.length && setI(x => (x + d + photos.length) % photos.length);
  return <Modal wide onClose={onClose}><div onKeyDown={e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }}>
    <div className="flex items-start justify-between gap-3"><h3 className="text-2xl">{project.title}</h3><button className="ghost" aria-label="Mbyll" onClick={onClose}><X size={18}/></button></div>
    {photos.length ? <img src={photos[i]} alt={`${project.title}, foto ${i + 1}`} className="my-3 max-h-[55vh] w-full object-contain"/> : <p className="my-8 text-center text-birch/60">Ende nuk ka foto për këtë projekt.</p>}
    {photos.length > 1 && <div className="flex items-center justify-center gap-4"><button className="ghost" aria-label="Foto e mëparshme" onClick={() => go(-1)}><ChevronLeft/></button>{i + 1} / {photos.length}<button className="ghost" aria-label="Foto tjetër" onClick={() => go(1)}><ChevronRight/></button></div>}
    <p className="mt-3 text-birch/70">{project.description}</p><p className="mt-1 text-sm text-oak">{project.material_specs}</p>
  </div></Modal>;
}
