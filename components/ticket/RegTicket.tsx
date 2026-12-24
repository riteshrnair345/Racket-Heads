'use client';

// The player's entry pass after registering: a tear-off ticket with their QR code.
// The QR is drawn here in the browser (nothing is sent to an outside QR service).
import { useEffect, useState, type ComponentType } from 'react';
import QRCode from 'qrcode';
import TearTicketJs from './TearTicket';
import './RegTicket.css';

// the ticket component is plain JS: give it loose prop types here
const TearTicket = TearTicketJs as unknown as ComponentType<Record<string, unknown>>;

type Props = {
  qrId: string;
  name: string;
  event?: { name?: string; date?: string; time?: string; venue?: string } | null;
};

// "RHK-0042-someone@mail.com" was base64-encoded into the QR id: show only the player number part
const ticketNo = (qrId: string) => {
  try {
    const raw = atob(qrId.replace(/-/g, '+').replace(/_/g, '/'));
    const id = raw.split('-').slice(0, 2).join('-');
    return /^[A-Za-z]+-?\d+$/.test(id) ? id : raw.split('-')[0];
  } catch {
    return '';
  }
};

const niceDate = (d?: string) => {
  if (!d) return '';
  const t = new Date(d + (d.length === 10 ? 'T00:00:00' : ''));
  return isNaN(t.getTime()) ? d : t.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};

// Draws the pass as one picture (club colours, event, QR, player, ticket no.) for the player to keep.
async function drawPass(o: { qr: string; name: string; eventName: string; when: string; venue: string; no: string }) {
  if (document.fonts) { try { await Promise.all([document.fonts.load('80px Anton'), document.fonts.load('700 40px Inter')]); } catch {} }
  const W = 1080, H = 1340, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (!g) throw new Error('no canvas');
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const fit = (text: string, font: (px: number) => string, max: number, px: number) => { let s = px; g.font = font(s); while (g.measureText(text).width > max && s > 20) { s -= 2; g.font = font(s); } return s; };
  g.fillStyle = '#F9EFC7'; g.fillRect(0, 0, W, H);
  const X = 90, Y = 90, TW = W - 180, BODY = 1150, RAD = 48, EDGE = Y + BODY;
  // the pass as it looks once the yellow stub is torn off: rounded top, ragged torn bottom edge
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const torn: [number, number][] = [];
  for (let x = X + TW; x >= X; x -= 7) torn.push([x, EDGE + 8 + (rnd() - 0.5) * 6 + Math.sin(x / 23) * 1.5]);
  torn[torn.length - 1] = [X, EDGE];
  g.beginPath();
  g.moveTo(X, EDGE); g.lineTo(X, Y + RAD); g.arcTo(X, Y, X + RAD, Y, RAD);
  g.lineTo(X + TW - RAD, Y); g.arcTo(X + TW, Y, X + TW, Y + RAD, RAD); g.lineTo(X + TW, EDGE);
  torn.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.save(); g.shadowColor = 'rgba(36,19,74,.18)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
  g.fillStyle = '#3B2470'; g.fill(); g.restore();
  // half perforation holes left along the tear
  g.fillStyle = '#F9EFC7';
  for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(X + 40 + i * ((TW - 80) / 15), EDGE + 9, 10, Math.PI, 0); g.fill(); }
  // paper fibres: a light frayed line along the torn edge
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; g.beginPath();
  torn.forEach(([x, y], i) => (i ? g.lineTo(x, y - 2 - rnd() * 2) : g.moveTo(x, y - 3)));
  g.stroke();
  const L = X + 64, R = X + TW - 64;
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#ECD975'; g.font = '56px Anton, Impact, sans-serif'; g.fillText('RACKETHEADS KOCHI', L, Y + 110);
  g.font = '700 28px Inter, Arial, sans-serif'; const chip = 'ENTRY PASS', cw = g.measureText(chip).width + 52;
  g.fillStyle = 'rgba(255,255,255,.12)'; rr(R - cw, Y + 66, cw, 58, 29); g.fill();
  g.fillStyle = '#fff'; g.fillText(chip, R - cw + 26, Y + 105);
  g.fillStyle = '#fff'; fit(o.eventName.toUpperCase(), (px) => `${px}px Anton, Impact, sans-serif`, R - L, 104); g.fillText(o.eventName.toUpperCase(), L, Y + 250);
  g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '500 36px Inter, Arial, sans-serif';
  if (o.when) g.fillText(o.when, L, Y + 310);
  if (o.venue) { fit(o.venue, (px) => `500 ${px}px Inter, Arial, sans-serif`, R - L, 36); g.fillText(o.venue, L, Y + 360); }
  const Q = 460, qx = (W - Q) / 2, qy = Y + 410;
  g.fillStyle = '#fff'; rr(qx - 26, qy - 26, Q + 52, Q + 52, 36); g.fill();
  const img = new Image(); img.src = o.qr; await img.decode();
  g.imageSmoothingEnabled = false; g.drawImage(img, qx, qy, Q, Q);
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '500 32px Inter, Arial, sans-serif'; g.textAlign = 'center';
  g.fillText('Show this at the check-in desk', W / 2, qy + Q + 84);
  g.textAlign = 'left'; g.strokeStyle = 'rgba(255,255,255,.25)'; g.setLineDash([10, 10]); g.lineWidth = 2;
  g.beginPath(); g.moveTo(L, Y + BODY - 120); g.lineTo(R, Y + BODY - 120); g.stroke(); g.setLineDash([]);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '700 26px Inter, Arial, sans-serif'; g.fillText('PLAYER', L, Y + BODY - 56);
  g.fillStyle = '#fff'; g.textAlign = 'right'; fit(o.name, (px) => `700 ${px}px Inter, Arial, sans-serif`, R - L - 200, 40); g.fillText(o.name, R, Y + BODY - 54);
  // ticket number under the pass, on the cream background
  if (o.no) { g.textAlign = 'center'; g.fillStyle = 'rgba(59,36,112,.55)'; g.font = '700 26px Inter, Arial, sans-serif'; g.fillText(`NO. ${o.no}`, W / 2, EDGE + 74); }
  return new Promise<Blob>((ok, bad) => c.toBlob((b) => (b ? ok(b) : bad(new Error('no image'))), 'image/png'));
}

export default function RegTicket({ qrId, name, event }: Props) {
  const [qr, setQr] = useState('');
  const [torn, setTorn] = useState(false);
  const [saved, setSaved] = useState<'' | 'saving' | 'saved' | 'failed'>('');
  const [narrow, setNarrow] = useState(false);
  const [mouse, setMouse] = useState(false); // computer with a mouse or trackpad: the ticket leans toward the pointer

  useEffect(() => {
    QRCode.toDataURL(qrId, { margin: 1, width: 360, errorCorrectionLevel: 'M', color: { dark: '#24134A', light: '#FFFFFF' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [qrId]);

  useEffect(() => {
    const pm = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onPm = () => setMouse(pm.matches);
    onPm();
    pm.addEventListener('change', onPm);
    const m = window.matchMedia('(max-width: 380px)');
    const on = () => setNarrow(m.matches);
    on();
    m.addEventListener('change', on);
    return () => { m.removeEventListener('change', on); pm.removeEventListener('change', onPm); };
  }, []);

  const no = ticketNo(qrId);
  const when = [niceDate(event?.date), event?.time].filter(Boolean).join(' · ');

  // Tearing the stub = "keep your pass": a picture of the pass is saved to the phone (Photos via the share
  // sheet on phones, a download on computers), so it is there at the venue even without the email.
  const savePass = async () => {
    if (!qr) return;
    setSaved('saving');
    try {
      const blob = await drawPass({ qr, name, eventName: event?.name || 'Weekend session', when, venue: event?.venue || '', no });
      const file = new File([blob], `racketheads-pass${no ? '-' + no : ''}.png`, { type: 'image/png' });
      const touch = matchMedia('(pointer: coarse)').matches;
      if (touch && navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: 'RacketHeads entry pass' }); setSaved('saved'); return; }
        catch (e) { if ((e as Error)?.name === 'AbortError') { setSaved(''); return; } }
      }
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setSaved('saved');
    } catch {
      setSaved('failed');
    }
  };

  return (
    <div className="rh-ticket-wrap">
      <TearTicket
        className="rh-ticket"
        orientation="vertical"
        width={340}
        height={600}
        stubSize={170}
        radius={20}
        holes={14}
        holeSize={7}
        notch={4}
        roughness={0.6}
        tearAngle={30}
        stretch={30}
        resistance={0.45}
        rotate={narrow ? 0 : -2}
        tilt={mouse}
        tiltMax={8}
        tiltReach={260}
        parallax={5}
        background="#3B2470"
        stubBackground="#ECD975"
        color="#FFFFFF"
        border
        borderColor="rgba(255,255,255,.14)"
        recenter
        onTear={() => { setTorn(true); savePass(); }}
        ariaLabel="Tear off the ticket stub"
        stub={
          <div className="rh-ticket__stub">
            <span className="rh-ticket__admit">Admit one</span>
            <span className="rh-ticket__stubline">RacketHeads Kochi{event?.date ? ` · ${niceDate(event.date)}` : ''}</span>
            {no ? <span className="rh-ticket__no">No. {no}</span> : null}
            <span className="rh-ticket__tearcue">Tear off to keep your pass</span>
          </div>
        }
      >
        <div className="rh-ticket__body">
          <div className="rh-ticket__top">
            <span className="rh-ticket__club">RacketHeads Kochi</span>
            <span className="rh-ticket__chip">Entry pass</span>
          </div>
          <h3 className="rh-ticket__event">{event?.name || 'Weekend session'}</h3>
          {when || event?.venue ? (
            <p className="rh-ticket__meta">
              {when}
              {when && event?.venue ? <br /> : null}
              {event?.venue}
            </p>
          ) : null}
          <div className="rh-ticket__qr">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt="Your QR entry code" draggable={false} />
            ) : (
              <span className="rh-ticket__qr-wait">Loading QR…</span>
            )}
          </div>
          <p className="rh-ticket__scan">Show this at the check-in desk</p>
          <div className="rh-ticket__player">
            <span>Player</span>
            <b>{name}</b>
          </div>
        </div>
      </TearTicket>
      {torn ? (
        <div className="rh-ticket__kept" aria-live="polite">
          <b>{saved === 'saved' ? (typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 'Pass saved to your phone' : 'Pass saved to your Downloads') : saved === 'saving' ? 'Saving your pass…' : saved === 'failed' ? 'Couldn’t save the picture' : 'Keep a copy of your pass'}</b>
          <span>{saved === 'failed' ? 'Take a screenshot of the ticket instead. It is in your email too.' : 'Your QR stays on this page and in your email too.'}</span>
          {saved !== 'saving' ? (
            <button type="button" className="rh-ticket__save" onClick={savePass}>{saved === 'saved' ? 'Save again' : 'Save pass to phone'}</button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
