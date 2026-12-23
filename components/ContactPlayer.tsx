import { Mail, MessageSquareText } from 'lucide-react';

export type PlayerContacts = { email: string | null; phone: string | null };

/** "98765 43210", "+91 98765-43210", "0 98765 43210" -> "919876543210"; null when it isn't a phone number */
function readPhone(value: string): string | null {
  if (!/^[+\d][\d\s().-]*$/.test(value)) return null;
  let digits = value.replace(/\D/g, '');
  if (value.startsWith('+')) return digits.length >= 8 && digits.length <= 15 ? digits : null;
  digits = digits.replace(/^00/, '').replace(/^0(?=\d{10}$)/, '');
  if (digits.length === 10) return `91${digits}`; // no country code: India
  return digits.length > 10 && digits.length <= 15 ? digits : null;
}

/** Works out what each value really is, whichever box it was typed in (a number in the email box still counts as a number). */
export function readContacts(...values: (string | undefined | null)[]): PlayerContacts {
  const found: PlayerContacts = { email: null, phone: null };
  for (const raw of values) {
    const value = (raw ?? '').trim();
    if (!value) continue;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) found.email ??= value;
    else found.phone ??= readPhone(value);
  }
  return found;
}

const button = 'w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white transition-colors';

export default function ContactPlayer({ name, contacts, message, subject }: { name: string; contacts: PlayerContacts; message: string; subject: string }) {
  const { email, phone } = contacts;
  if (!email && !phone) return <span className="text-xs text-slate-500 font-medium">No contact given</span>;
  const text = encodeURIComponent(message);
  return (
    <div className="flex items-center gap-2">
      {phone && (
        <>
          <a href={`https://wa.me/${phone}?text=${text}`} target="_blank" rel="noopener noreferrer" title={`WhatsApp ${name}`} aria-label={`WhatsApp ${name}`} className={`${button} text-[#128C4B] hover:bg-emerald-50 hover:border-emerald-200`}>
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
          </a>
          <a href={`sms:+${phone}?&body=${text}`} title={`Text ${name}`} aria-label={`Text ${name}`} className={`${button} text-sky-700 hover:bg-sky-50 hover:border-sky-200`}>
            <MessageSquareText className="w-[18px] h-[18px]" />
          </a>
        </>
      )}
      {email && (
        <a href={`mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent(subject)}&body=${text}`} title={`Email ${name}`} aria-label={`Email ${name}`} className={`${button} text-brand-purple hover:bg-violet-50 hover:border-violet-200`}>
          <Mail className="w-[18px] h-[18px]" />
        </a>
      )}
    </div>
  );
}
