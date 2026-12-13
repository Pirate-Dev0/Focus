// Section « Dépôt de Claude » de l'accueil : la dernière vidéo déposée par Claude, sa description et un bouton copier.
import { useEffect, useState } from 'react';
import { Check as CheckIcon, Copy, Download, ExternalLink } from 'lucide-react';
import { loadVideo, useDepot, type DepotItem } from '../depot';
import { toast } from './ui';
import { fmtDate, haptic, today } from '../utils';

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

export function DepotSection() {
  const items = useDepot();
  const [sel, setSel] = useState<string | null>(null);
  if (!items.length) return null;
  const cur = items.find((x) => x.id === sel) || items[0];
  const others = items.filter((x) => x.id !== cur.id).slice(0, 13);
  return (
    <section className="home-section">
      <div className="section-title"><span>Dépôt de Claude{items.length > 1 && <span className="count">{items.length}</span>}</span></div>
      <DepotCard key={cur.id} item={cur} />
      {others.length > 0 && (
        <div className="depot-older">
          {others.map((x) => (
            <button key={x.id} className="depot-chip" onClick={() => { haptic(); setSel(x.id); }}>
              <span className="faint">{x.date ? cap(fmtDate(x.date)) : ''}</span> {x.title}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function DepotCard({ item }: { item: DepotItem }) {
  const [url, setUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [err, setErr] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!item.video) return;
    let u = '';
    let alive = true;
    loadVideo(item.video).then(
      (b) => {
        if (!alive) return;
        u = URL.createObjectURL(b);
        setBlob(b);
        setUrl(u);
      },
      () => alive && setErr(true)
    );
    return () => {
      alive = false;
      if (u) URL.revokeObjectURL(u);
    };
  }, [item.video]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.caption);
    } catch {
      // ancien Safari : copie via un champ caché
      const ta = document.createElement('textarea');
      ta.value = item.caption;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    haptic();
    setCopied(true);
    toast('Description copiée');
    setTimeout(() => setCopied(false), 1800);
  };

  const fileName = (item.video || 'video.mp4').split('/').pop()!;
  const save = async () => {
    if (!blob) return;
    const file = new File([blob], fileName, { type: blob.type || 'video/mp4' });
    // iPhone : la feuille de partage propose « Enregistrer la vidéo », TikTok, Instagram…
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
      } catch {}
      return;
    }
    const a = document.createElement('a');
    a.href = url!;
    a.download = fileName;
    a.click();
  };

  const isToday = item.date === today();
  return (
    <div className="card depot-card">
      {item.video && (
        <div className="depot-video">
          {url ? (
            <video src={url} controls playsInline loop muted preload="metadata" />
          ) : (
            <span className="faint small">{err ? 'Vidéo introuvable (relance la synchro)' : 'Chargement de la vidéo…'}</span>
          )}
        </div>
      )}
      <div className="depot-body">
        <div className="row-between" style={{ gap: 8 }}>
          <b className="depot-title">{item.title}</b>
          {item.date && <span className={'depot-date' + (isToday ? ' today' : '')}>{cap(fmtDate(item.date))}</span>}
        </div>
        {item.caption && <p className="depot-caption">{item.caption}</p>}
        <div className="depot-actions">
          {item.caption && (
            <button className="btn btn-primary" onClick={copy}>
              {copied ? <CheckIcon size={15} /> : <Copy size={15} />} {copied ? 'Copié' : 'Copier la description'}
            </button>
          )}
          {item.video && (
            <button className="btn" onClick={save} disabled={!blob} style={{ opacity: blob ? 1 : 0.5 }}>
              <Download size={15} /> Enregistrer
            </button>
          )}
          {item.link && (
            <a className="btn btn-ghost" href={item.link} target="_blank" rel="noreferrer" aria-label="Ouvrir le lien"><ExternalLink size={15} /></a>
          )}
        </div>
      </div>
    </div>
  );
}
