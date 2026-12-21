// Deeper email checks for the Register form, so QR passes reach a real inbox:
//  1. typo suggestions for common providers (gmial.com -> gmail.com)
//  2. throwaway / temporary inbox services are refused
//  3. the domain must be able to receive mail (looked up with a public DNS service).
// What this can't know is whether a mailbox like xyz@gmail.com really exists:
// only sending a code to the address can prove that (server side).

const POPULAR = [
  'gmail.com', 'yahoo.com', 'yahoo.co.in', 'yahoo.in', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com',
  'icloud.com', 'me.com', 'rediffmail.com', 'protonmail.com', 'proton.me', 'zoho.com', 'aol.com', 'gmx.com',
];

const THROWAWAY = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'sharklasers.com', 'grr.la', '10minutemail.com',
  '10minutemail.net', 'tempmail.com', 'temp-mail.org', 'tempmail.net', 'tempmailo.com', 'yopmail.com', 'yopmail.net',
  'trashmail.com', 'getnada.com', 'nada.email', 'dispostable.com', 'maildrop.cc', 'throwawaymail.com', 'fakeinbox.com',
  'mintemail.com', 'emailondeck.com', 'moakt.com', 'mohmal.com', 'mailnesia.com', 'spamgourmet.com', 'tempail.com',
  'burnermail.io', 'mailpoof.com', 'mytemp.email', 'tempr.email', 'discard.email', 'inboxkitten.com', 'emailfake.com',
]);

function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** "anu@gmial.com" -> "anu@gmail.com"; null when nothing better is likely. */
export function suggestEmail(raw: string): string | null {
  const v = raw.trim().toLowerCase();
  const at = v.lastIndexOf('@'); if (at < 1) return null;
  const local = v.slice(0, at), domain = v.slice(at + 1);
  if (!domain || POPULAR.includes(domain)) return null;
  // gmail.con / gmail.co / gmail.cm -> gmail.com
  const fixedEnd = domain.replace(/\.(con|cpm|cmo|cm|om|co|comm|vom)$/, '.com');
  if (fixedEnd !== domain && POPULAR.includes(fixedEnd)) return `${local}@${fixedEnd}`;
  let best: string | null = null, bestD = 3;
  for (const p of POPULAR) {
    const dd = distance(domain, p);
    if (dd < bestD && dd <= (p.length > 9 ? 2 : 1) + (domain.split('.')[0].length > 4 ? 1 : 0)) { best = p; bestD = dd; }
  }
  return best && bestD > 0 ? `${local}@${best}` : null;
}

const cache = new Map<string, Promise<boolean | null>>();

/** true = domain can receive mail, false = it can't, null = couldn't check (network) — treat as OK. */
async function domainAcceptsMail(domain: string): Promise<boolean | null> {
  const ask = async (type: 'MX' | 'A') => {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
    try {
      const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`,
        { headers: { accept: 'application/dns-json' }, signal: ctl.signal });
      if (!r.ok) return null;
      const j = await r.json();
      if (j.Status === 3) return false; // the domain doesn't exist
      return Array.isArray(j.Answer) && j.Answer.some((a: { type: number }) => a.type === (type === 'MX' ? 15 : 1));
    } catch { return null; } finally { clearTimeout(t); }
  };
  const mx = await ask('MX');
  if (mx !== false) return mx;          // has mail servers, or couldn't check
  return (await ask('A')) ? true : false; // no mail servers: a plain web address can still take mail
}

/** Full check before registering: '' when fine, otherwise the message to show. */
export async function checkEmailDeliverable(raw: string): Promise<{ error: string; suggestion: string | null; hard: boolean }> {
  const v = raw.trim().toLowerCase();
  const domain = v.slice(v.lastIndexOf('@') + 1);
  const suggestion = suggestEmail(v);
  if (THROWAWAY.has(domain)) return { error: 'Temporary email addresses can’t receive your QR pass. Please use your own email.', suggestion: null, hard: true };
  if (!cache.has(domain)) cache.set(domain, domainAcceptsMail(domain));
  const ok = await cache.get(domain)!;
  if (ok === false) return { error: suggestion ? `Did you mean ${suggestion}? This address can’t receive email.` : 'This email address can’t receive email. Please check it.', suggestion, hard: true };
  if (suggestion) return { error: `Did you mean ${suggestion}?`, suggestion, hard: false };
  return { error: '', suggestion: null, hard: false };
}
