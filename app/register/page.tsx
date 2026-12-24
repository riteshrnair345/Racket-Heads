'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Mail, RotateCcw } from 'lucide-react';
import Script from 'next/script';
import RHShell from '@/components/rh/Shell';
import { checkName, checkEmail, checkPhone, checkAge } from '@/lib/validate';
import { sessionPhase } from '@/lib/sessionTime';
import { checkEmailDeliverable } from '@/lib/emailCheck';
import RegTicket from '@/components/ticket/RegTicket';

type EventStatus = {
  id: string;
  name: string;
  date: string;
  time?: string;
  venue?: string;
  requiresPayment?: boolean;
  amount?: number;
  eventType?: 'community' | 'doubles';
  count: number;
  maxSlots: number;
  isFull: boolean;
};

const COMMUNITY_PHOTOS = [
  {
    url: "/uploads/gallery_community_event.jpg",
    title: "Weekend Community Session",
    tag: "Community"
  },
  {
    url: "/uploads/court_doubles_action.jpg",
    title: "High-Paced Doubles Rallies",
    tag: "Matchplay"
  },
  {
    url: "/uploads/court_shuttle_challenge.jpg",
    title: "Tournament Shuttles & Drills",
    tag: "Training"
  },
  {
    url: "/uploads/upload_1784530584477-865641431.jpg",
    title: "Smiles on the Court",
    tag: "Squad"
  }
];

const SKILL_LEVELS = [
  { 
    id: 'Beginner', 
    label: 'Beginner', 
    desc: 'Learning rallies, basic serves & court positioning' 
  },
  { 
    id: 'Amateur', 
    label: 'Amateur', 
    desc: 'Consistent clears, drop shots & regular friendly play' 
  },
  { 
    id: 'Advanced', 
    label: 'Advanced', 
    desc: 'Powerful smashes, quick drives & tactical court play' 
  },
  { 
    id: 'Professional', 
    label: 'Professional', 
    desc: 'Tournament-ready competitive speed & endurance' 
  },
];

const PLAYING_DURATIONS = ['< 1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years'];

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '';
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    const [_, y, m, d] = match;
    return `${d}-${m}-${y}`;
  }
  return dateStr;
};

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '+91 ',
    age: '',
    gender: '',
    proficiency: '',
    duration: '',
    shoes: '',
    heardFrom: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketData, setTicketData] = useState<{ qrId: string; name: string; isWaitlisted: boolean; isDoubles?: boolean; event?: { name?: string; date?: string; time?: string; venue?: string } | null } | null>(null);
  
  // Registration limit states
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [activeEvents, setActiveEvents] = useState<EventStatus[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  // an upcoming session whose registration the admin has closed (shown instead of "No Active Sessions")
  const [closedUpcoming, setClosedUpcoming] = useState<{ name?: string; date?: string; time?: string; venue?: string; live?: boolean } | null>(null);

  // Field checks: message per field, shown under the field
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const FIELD_CHECKS: Record<string, (v: string) => string> = { name: checkName, email: checkEmail, phone: checkPhone, age: checkAge };
  const checkField = (name: string, value: string) => {
    const msg = FIELD_CHECKS[name] ? FIELD_CHECKS[name](value) : (value ? '' : 'Please choose an option.');
    setFieldErrors(prev => ({ ...prev, [name]: msg }));
    return msg;
  };
  // Deeper email check (typos, temporary inboxes, domains that can't receive mail) so QR passes arrive
  const [emailIssue, setEmailIssue] = useState<{ error: string; suggestion: string | null; hard: boolean } | null>(null);
  const [emailKept, setEmailKept] = useState('');   // the address the player confirmed is right ("Keep mine")
  const [emailChecking, setEmailChecking] = useState(false);
  const runEmailCheck = async (value: string) => {
    if (checkEmail(value)) return null;               // format problems are shown by the normal check
    setEmailChecking(true);
    try {
      const r = await checkEmailDeliverable(value);
      const issue = r.error && !(r.hard === false && emailKept === value.trim()) ? r : null;
      setEmailIssue(issue);
      return issue;
    } finally { setEmailChecking(false); }
  };
  const useSuggestedEmail = (suggestion: string) => {
    const newFormData = { ...formData, email: suggestion };
    setFormData(newFormData);
    localStorage.setItem('rhk_register_draft', JSON.stringify(newFormData));
    setEmailIssue(null);
    setFieldErrors(prev => ({ ...prev, email: '' }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const v = e.target.value.trim();
    // only nag once something has been typed; empty fields are flagged when the form is sent
    if (v && v !== '+91') checkField(e.target.name, e.target.value);
    if (e.target.name === 'email' && v && !checkEmail(v)) runEmailCheck(v);
  };
  const fieldError = (name: string) => fieldErrors[name] ? <span className="reg-field-err" id={`err-${name}`} role="alert">{fieldErrors[name]}</span> : null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (e.target.name === 'email' && emailIssue) setEmailIssue(null);
    if (fieldErrors[e.target.name]) {
      if (FIELD_CHECKS[e.target.name]) checkField(e.target.name, e.target.value);
      else setFieldErrors(prev => ({ ...prev, [e.target.name]: '' })); // a dropdown: any choice is fine
    }
    const newFormData = { ...formData, [e.target.name]: e.target.value };
    setFormData(newFormData);
    localStorage.setItem('rhk_register_draft', JSON.stringify(newFormData));
  };

  const handleSelect = (name: string, value: string) => {
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: '' }));
    const newFormData = { ...formData, [name]: value };
    setFormData(newFormData);
    localStorage.setItem('rhk_register_draft', JSON.stringify(newFormData));
  };

  // when the ticket appears after registering, start at the top so the "Your ticket" heading is seen first
  useEffect(() => {
    if (ticketData) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [ticketData]);

  // Local design preview only (never on the live site): /register?preview=ticket shows the "You're in" screen
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;
    if (new URLSearchParams(window.location.search).get('preview') !== 'ticket') return;
    setTicketData({
      qrId: btoa('RHK-0042-preview@example.com').replace(/=/g, ''),
      name: 'Athul',
      isWaitlisted: false,
      event: { name: 'Sunday Smash', date: '2026-12-27', time: '6:00 – 8:00 PM', venue: 'Kadavanthra indoor courts, Kochi' },
    });
  }, []);

  useEffect(() => {
    // 1. Fetch Draft Data
    const draft = localStorage.getItem('rhk_register_draft');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        setFormData({
          name: parsed.name || '',
          email: parsed.email || '',
          phone: parsed.phone || '+91 ',
          age: parsed.age || '',
          gender: parsed.gender || '',
          proficiency: parsed.proficiency || '',
          duration: parsed.duration || '',
          shoes: parsed.shoes || '',
          heardFrom: parsed.heardFrom || '',
        });
      } catch (e) {
        console.error('Failed to parse draft form data');
      }
    }

    // 2. Fetch Registration Status
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/registration-status');
        const data = await res.json();
        if (data.success && data.events) {
          // Only sessions that haven't started yet can be booked (a session in progress or over is not offered)
          const bookable: EventStatus[] = data.events.filter((ev: EventStatus) => sessionPhase(ev.date, ev.time) === 'upcoming');
          setActiveEvents(bookable);
          // "Book this session" on the home page links here with ?event=<id>: open that session directly
          const wanted = new URLSearchParams(window.location.search).get('event');
          const match = wanted ? bookable.find((ev: EventStatus) => ev.id === wanted && !(ev.eventType === 'doubles' && ev.isFull)) : null;
          if (match) {
            setSelectedEventId(match.id);
          } else if (bookable.length === 1) {
            setSelectedEventId(bookable[0].id);
          }
          // Nothing bookable: if a session is on right now or still coming up, say so (so it doesn't look cancelled)
          if (bookable.length === 0) {
            try {
              const all = await (await fetch('/api/events')).json();
              const soon = (all?.events || [])
                .filter((ev: any) => ev && ev.date && ['upcoming', 'live'].includes(sessionPhase(ev.date, ev.time)))
                .filter((ev: any) => !ev.isActive || sessionPhase(ev.date, ev.time) === 'live')
                .sort((a: any, b: any) => String(a.date).localeCompare(String(b.date)));
              const pick = soon.find((ev: any) => ev.id === wanted) || soon.find((ev: any) => sessionPhase(ev.date, ev.time) === 'live') || soon[0] || null;
              setClosedUpcoming(pick ? { ...pick, live: sessionPhase(pick.date, pick.time) === 'live' } : null);
            } catch { /* keep the plain "no sessions" message */ }
          }
        }
      } catch (err) {
        console.error('Failed to check registration status', err);
      } finally {
        setIsCheckingStatus(false);
      }
    };
    checkStatus();
  }, []);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedEventId) {
      setError("Please select an event to register for.");
      return;
    }

    const selectedEvent = activeEvents.find(event => event.id === selectedEventId);
    const isDoubles = selectedEvent?.eventType === 'doubles';

    // Validation: check every field and show each problem under its field
    const fields = ['name', 'email', 'phone', 'age', 'gender', ...(isDoubles ? [] : ['proficiency', 'duration', 'heardFrom'])];
    const errs: Record<string, string> = {};
    fields.forEach(f => {
      const v = String((formData as any)[f] ?? '');
      errs[f] = FIELD_CHECKS[f] ? FIELD_CHECKS[f](v) : (v ? '' : 'Please choose an option.');
    });
    setFieldErrors(errs);
    const firstBad = fields.find(f => errs[f]);
    if (firstBad) {
      setError("Please check the highlighted fields before continuing.");
      const el = document.getElementById(`reg-${firstBad}`) || document.getElementById(`grp-${firstBad}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) el.focus({ preventScroll: true });
      return;
    }

    // Make sure the QR pass can actually be delivered to this email
    const emailProblem = await runEmailCheck(formData.email);
    if (emailProblem) {
      setError("Please check your email address so your QR pass reaches you.");
      const el = document.getElementById('reg-email');
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (el as HTMLInputElement | null)?.focus({ preventScroll: true });
      return;
    }

    setIsLoading(true);
    setError(null);

    // Save draft so the user doesn't lose their data if they come back
    localStorage.setItem('rhk_register_draft', JSON.stringify(formData));

    try {
      if (selectedEvent?.eventType === 'doubles' && selectedEvent?.isFull) {
        setError("This regular game session is full. Registrations are closed.");
        setIsLoading(false);
        return;
      }

      const isWaitlistExpected = selectedEvent?.eventType === 'doubles' ? false : selectedEvent?.isFull;
      const requiresPayment = selectedEvent?.requiresPayment ?? true;

      const completeRegistration = async (paymentData: any = {}) => {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            age: formData.age,
            gender: formData.gender,
            proficiency: formData.proficiency,
            duration: formData.duration,
            shoes: 'Required',
            heardFrom: formData.heardFrom,
            eventId: selectedEventId,
            ...paymentData
          }),
        });

        const data = await res.json();

        if (data.success && data.qrId) {
          // Show success state instantly
          setTicketData({ qrId: data.qrId, name: data.name, isWaitlisted: data.isWaitlisted || false, isDoubles: selectedEvent?.eventType === 'doubles', event: selectedEvent ? { name: selectedEvent.name, date: selectedEvent.date, time: selectedEvent.time, venue: selectedEvent.venue } : null });
          setIsLoading(false);
        } else {
          setError(data.error || "Failed to register. Please try again.");
          setIsLoading(false);
        }
      };

      if (isWaitlistExpected || !requiresPayment) {
        // Bypass payment and add to waitlist or register directly
        await completeRegistration({});
      } else {
        // 1. Create order
        const paymentAmount = (selectedEvent?.amount ?? 150) * 100; // INR to paise
        const orderRes = await fetch('/api/razorpay/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            amount: paymentAmount,
            eventId: selectedEventId,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            age: formData.age,
            gender: formData.gender,
            proficiency: formData.proficiency,
            duration: formData.duration,
            shoes: 'Required',
            heardFrom: formData.heardFrom,
          })
        });
        const orderData = await orderRes.json();
        
        if (!orderData.success) {
          setError(orderData.error || "Could not initialize payment.");
          setIsLoading(false);
          return;
        }

        // 2. Open Razorpay Modal
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "",
          amount: orderData.order.amount,
          currency: orderData.order.currency,
          name: "RacketHeads Kochi",
          description: "Session Registration",
          order_id: orderData.order.id,
          handler: async function (response: any) {
            // 3. Complete registration with payment details
            await completeRegistration({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature
            });
          },
          prefill: {
            name: formData.name,
            email: formData.email,
            contact: formData.phone
          },
          theme: {
            color: "#2e1065" // brand-purple
          },
          modal: {
            ondismiss: function() {
              setIsLoading(false);
            }
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (response: any) {
          setError("Payment failed. Please try again.");
          setIsLoading(false);
        });
        rzp.open();
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
      setIsLoading(false);
    }
  };

  const getCourtDuration = (event?: EventStatus | null) => {
    if (!event || !event.time) return '2 hrs';
    const regex = /(\d+)(?::(\d+))?\s*(am|pm)?\s*(?:-|to)\s*(\d+)(?::(\d+))?\s*(am|pm)/i;
    const match = event.time.match(regex);
    if (!match) return '2 hrs';
    let [_, h1, m1 = 0, mer1, h2, m2 = 0, mer2] = match;
    mer2 = mer2.toUpperCase();
    mer1 = (mer1 || mer2).toUpperCase();
    let hour1 = parseInt(h1);
    let hour2 = parseInt(h2);
    let min1 = parseInt(String(m1));
    let min2 = parseInt(String(m2));
    if (mer1 === 'PM' && hour1 < 12) hour1 += 12;
    if (mer1 === 'AM' && hour1 === 12) hour1 = 0;
    if (mer2 === 'PM' && hour2 < 12) hour2 += 12;
    if (mer2 === 'AM' && hour2 === 12) hour2 = 0;
    let diffMin = (hour2 * 60 + min2) - (hour1 * 60 + min1);
    if (diffMin < 0) diffMin += 24 * 60;
    const hrs = diffMin / 60;
    return hrs === 1 ? '1 hr' : `${hrs} hrs`;
  };

  const WA_PATH = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

  // Page frame in the new RacketHeads design: navbar, dark header that fades into cream, footer
  const frame = (body: React.ReactNode) => (
    <RHShell page="book">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      {/* the email check looks up the email's domain here; connecting early makes the first check quick */}
      <link rel="preconnect" href="https://cloudflare-dns.com" crossOrigin="anonymous" />
      <section className="page-hero legal-hero book-hero" id="hero">
        <div className="page-hero__inner">
          {/* after registering, the page becomes the player's ticket page */}
          <h1>{ticketData ? (ticketData.isWaitlisted ? 'Waitlist' : 'Your ticket') : 'Register'}</h1>
          <p className="kicker kicker--light">{ticketData ? (ticketData.isWaitlisted ? 'We will let you know if a spot opens up.' : 'See you on court.') : 'Secure your spot on court.'}</p>
        </div>
      </section>
      <section className="section legal legal--light legal--first legal--solo booking">
        <div className="reg">{body}</div>
      </section>
    </RHShell>
  );

  const essentials = (
    <div className="reg-card">
      <span className="reg-tag">Courtside essentials</span>
      <ul className="reg-list">
        <li><b>Non-marking shoes:</b> mandatory for all indoor courts.</li>
        <li><b>Your racket:</b> bring your racket (spares available if requested).</li>
        <li><b>Hydration:</b> water bottle recommended.</li>
      </ul>
    </div>
  );

  const help = (
    <div className="reg-card reg-help">
      <p><b>Have questions?</b>Chat with our organisers</p>
      <a className="reg-wa" href="https://wa.me/919037498391" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={WA_PATH} /></svg>WhatsApp
      </a>
    </div>
  );

  // Ticket Confirmation View
  if (ticketData) {
    return frame(
      <div className="reg-done-stack">
      <div className="reg-card reg-center reg-done reg-done--head">
        <span className="reg-tag">{ticketData.isWaitlisted ? 'Waitlist confirmed' : 'Registration complete'}</span>
        <h1>{ticketData.isWaitlisted ? `You're on the waitlist, ${ticketData.name}` : `You're in, ${ticketData.name}`}</h1>
        <p className="reg-sub">
          {ticketData.isWaitlisted ? "The event is currently full, but we've reserved your spot in line." : "We've locked in your spot for the upcoming session!"}
        </p>
      </div>
      {!ticketData.isWaitlisted && !ticketData.isDoubles ? (
        <div className="reg-done--ticket">
          <RegTicket qrId={ticketData.qrId} name={ticketData.name} event={ticketData.event} />
        </div>
      ) : null}
      <div className="reg-card reg-done reg-done--next">
        <div className="reg-next">
          <p className="reg-next__title">{ticketData.isWaitlisted ? 'What happens next' : 'Before you play'}</p>
          <ul className="reg-steps">
            <li>
              <span className="reg-steps__ico"><Mail aria-hidden="true" /></span>
              <span>
                <b>{ticketData.isWaitlisted ? 'Waitlist confirmation emailed' : ticketData.isDoubles ? 'Confirmation emailed' : 'Your pass is in your email too'}</b>
                {ticketData.isWaitlisted
                  ? 'If a slot opens up, we will contact you straight away to upgrade your ticket.'
                  : <>Not in your inbox within a few minutes? Check your <strong>Spam or Junk</strong> folder.</>}
              </span>
            </li>
            {!ticketData.isWaitlisted ? (
              <li>
                <span className="reg-steps__ico"><Clock aria-hidden="true" /></span>
                <span><b>Arrive 15 minutes early</b>Bring non-marking badminton shoes. They are a must on indoor courts.</span>
              </li>
            ) : null}
            <li>
              <span className="reg-steps__ico"><RotateCcw aria-hidden="true" /></span>
              <span><b>Plans changed?</b>Cancel at least <strong>24 hours</strong> before the session and your fee is refunded.</span>
            </li>
          </ul>
          <p className="reg-ask">
            Need to cancel or have a question?{' '}
            <a href="https://wa.me/919037498391" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="reg-ask__wa"><path d={WA_PATH} /></svg>Message us on WhatsApp
            </a>
          </p>
        </div>
        <div className="reg-btns">
        <button
          className="reg-btn"
          onClick={() => {
            setTicketData(null);
            const blankForm = { name: '', email: '', phone: '+91 ', age: '', gender: '', proficiency: '', duration: '', shoes: '', heardFrom: '' };
            setFormData(blankForm);
            localStorage.removeItem('rhk_register_draft');
          }}
        >
          Register another player
        </button>
        <a className="reg-btn reg-btn--ghost" href="/" style={{ marginTop: 10 }}>Return to Homepage</a>
        </div>
      </div>
      </div>
    );
  }

  // Checking Status Loader
  if (isCheckingStatus) {
    return frame(
      <div className="reg-card reg-center">
        <div className="reg-loading"><span className="reg-spin" />Checking event slots...</div>
      </div>
    );
  }

  // Empty State
  if (activeEvents.length === 0) {
    return frame(
      <div className="book">
        <div className="book__copy">
          {closedUpcoming?.live ? (
            <>
              <p className="book__tag book__tag--paused">Happening now</p>
              <h2>Session in progress.</h2>
              <p className="book__text">
                <strong>{closedUpcoming.name || "Today's session"}</strong> is on right now
                {closedUpcoming.venue ? ` at ${closedUpcoming.venue}` : ''}{closedUpcoming.time ? ` (${closedUpcoming.time})` : ''}. Booking has closed for this one.
              </p>
              <p className="book__text">Join our WhatsApp broadcast to hear first when the next slots open.</p>
            </>
          ) : closedUpcoming ? (
            <>
              <p className="book__tag book__tag--paused">Registration closed</p>
              <h2>Registration closed.</h2>
              <p className="book__text">
                Registration for <strong>{closedUpcoming.name || 'the next session'}</strong> on{' '}
                <strong>{[formatDate(closedUpcoming.date || ''), closedUpcoming.time].filter(Boolean).join(', ')}</strong>
                {closedUpcoming.venue ? ` at ${closedUpcoming.venue}` : ''} has closed. The session is still on. See you on court!
              </p>
              <p className="book__text">Missed this one? Join our WhatsApp broadcast to hear first when the next slots open.</p>
            </>
          ) : (
            <>
              <p className="book__tag book__tag--paused">Registration paused</p>
              <h2>No Active Sessions</h2>
              <p className="book__text">There are currently no events open for registration right now.</p>
              <p className="book__text">New weekend slots open mid-week! Join our WhatsApp broadcast to receive instant priority alerts.</p>
            </>
          )}
          <div className="booking__ctas">
            <a className="book__btn book__btn--wa" href="https://chat.whatsapp.com/FboiKzrHqxU2E07rWwstnz" target="_blank" rel="noopener noreferrer">
              <span className="soc soc--wa btn-soc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={WA_PATH} /></svg></span>Join WhatsApp broadcast
            </a>
            <a className="book__btn book__btn--ghost" href="/">Return to Homepage</a>
          </div>
        </div>
        <div className="book__art" aria-hidden="true">
          <img className="book__shuttles" src="/assets/shuttles.png" alt="" width={900} height={639} />
        </div>
      </div>
    );
  }

  const selectedEvent = activeEvents.find(e => e.id === selectedEventId);

  const eventCard = (event: EventStatus, doubles: boolean) => (
    <button
      key={event.id}
      type="button"
      className="reg-card reg-event"
      disabled={doubles && event.isFull}
      onClick={() => { if (!(doubles && event.isFull)) setSelectedEventId(event.id); }}
    >
      <b>{event.name}</b>
      <span>{formatDate(event.date)}{event.time ? ` · ${event.time}` : ''}</span>
      {event.venue && <span>{event.venue}</span>}
      <div className="reg-event__foot">
        <span>{doubles ? (event.isFull ? 'Session full' : 'Slots available') : (event.isFull ? 'Waitlist open' : 'Slots available')}</span>
        <span>{doubles && event.isFull ? 'Registrations closed' : 'Select session'}</span>
      </div>
    </button>
  );

  return frame(
    <>
      {/* Event Selection Screen (when multiple active events exist and none selected) */}
      {activeEvents.length > 1 && !selectedEventId && (
        <div>
          <h2 className="reg-h">Select a session</h2>
          <p className="reg-sub">Pick the session that fits your weekend schedule.</p>
          {activeEvents.filter(e => e.eventType === 'doubles').length > 0 && (
            <div className="reg-group">
              <h3>Doubles match-up sessions</h3>
              <div className="reg-events">{activeEvents.filter(e => e.eventType === 'doubles').map(e => eventCard(e, true))}</div>
            </div>
          )}
          {activeEvents.filter(e => e.eventType !== 'doubles').length > 0 && (
            <div className="reg-group">
              <h3>Community events</h3>
              <div className="reg-events">{activeEvents.filter(e => e.eventType !== 'doubles').map(e => eventCard(e, false))}</div>
            </div>
          )}
        </div>
      )}

      {selectedEventId && selectedEvent && (
        <div className="reg-grid">
          {/* Left: selected session + essentials */}
          <aside className="reg-aside">
            <div className="reg-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <span className="reg-tag">Selected session</span>
                {activeEvents.length > 1 && (
                  <button type="button" className="reg-link-btn" onClick={() => setSelectedEventId('')}>Change session</button>
                )}
              </div>
              <h2>{selectedEvent.name}</h2>
              <div className="reg-facts">
                <div className="reg-fact"><Calendar /><span>{formatDate(selectedEvent.date)}</span></div>
                {selectedEvent.time && <div className="reg-fact"><Clock /><span>{selectedEvent.time}</span></div>}
                {selectedEvent.venue && (
                  <div className="reg-fact">
                    <MapPin />
                    <span>
                      {selectedEvent.venue}<br />
                      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedEvent.venue)}`} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
                    </span>
                  </div>
                )}
              </div>
              <div className="reg-fee"><small>Session pass</small><b>{selectedEvent.requiresPayment === false ? 'Free' : `₹${selectedEvent.amount ?? 150}`}</b></div>
            </div>
            <div className="reg-only-desktop">{essentials}</div>
            <div className="reg-only-desktop">{help}</div>
          </aside>

          {/* Right: the player registration form */}
          <div>
            <div className="reg-card reg-form">
              <h2>Player registration</h2>
              <p className="reg-sub">Fill in your details below to lock in your spot for this weekend&apos;s session.</p>

              {error && <div className="reg-error" role="alert">{error}</div>}

              <form onSubmit={handlePayment} noValidate>
                <div className="reg-fields">
                  <div className="reg-field reg-field--full">
                    <label htmlFor="reg-name">Full name <i>*</i></label>
                    <input id="reg-name" className="reg-input" type="text" name="name" required value={formData.name} onChange={handleChange} onBlur={handleBlur} aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? 'err-name' : undefined} placeholder="e.g. Rahul Nair" autoComplete="name" />
                    {fieldError('name')}
                  </div>
                  <div className="reg-field">
                    <label htmlFor="reg-email">Email address <i>*</i></label>
                    <input id="reg-email" className="reg-input" type="email" name="email" required value={formData.email} onChange={handleChange} onBlur={handleBlur} aria-invalid={!!fieldErrors.email || !!emailIssue} aria-describedby={fieldErrors.email ? 'err-email' : undefined} placeholder="name@example.com" autoComplete="email" />
                    {fieldError('email')}
                    {!fieldErrors.email && emailChecking && <span className="reg-field-note">Checking your email…</span>}
                    {!fieldErrors.email && emailIssue && (
                      <span className="reg-field-err" id="err-email-deliver" role="alert">
                        {emailIssue.error}
                        {(emailIssue.suggestion || !emailIssue.hard) && (
                          <span className="reg-email-actions">
                            {emailIssue.suggestion && (
                              <button type="button" className="reg-chip-btn" onClick={() => useSuggestedEmail(emailIssue.suggestion!)}>Use {emailIssue.suggestion}</button>
                            )}
                            {!emailIssue.hard && (
                              <button type="button" className="reg-chip-btn reg-chip-btn--ghost" onClick={() => { setEmailKept(formData.email.trim()); setEmailIssue(null); }}>Keep mine</button>
                            )}
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                  <div className="reg-field">
                    <label htmlFor="reg-phone">WhatsApp number <i>*</i></label>
                    <input id="reg-phone" className="reg-input" type="tel" name="phone" required value={formData.phone} onChange={handleChange} onBlur={handleBlur} aria-invalid={!!fieldErrors.phone} aria-describedby={fieldErrors.phone ? 'err-phone' : undefined} placeholder="+91 98765 43210" autoComplete="tel" />
                    {fieldError('phone')}
                  </div>
                  <div className="reg-field">
                    <label htmlFor="reg-age">Age <i>*</i></label>
                    <input id="reg-age" className="reg-input" type="number" name="age" required value={formData.age} onChange={handleChange} onBlur={handleBlur} aria-invalid={!!fieldErrors.age} aria-describedby={fieldErrors.age ? 'err-age' : undefined} placeholder="e.g. 25" min="5" max="100" inputMode="numeric" />
                    {fieldError('age')}
                  </div>
                  <div className="reg-field">
                    <label htmlFor="reg-gender">Gender <i>*</i></label>
                    <select id="reg-gender" className="reg-input" name="gender" value={formData.gender} onChange={handleChange} onBlur={handleBlur} aria-invalid={!!fieldErrors.gender}>
                      <option value="" disabled>Select an option...</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                    {fieldError('gender')}
                  </div>

                  {selectedEvent.eventType !== 'doubles' && (
                    <div className="reg-field reg-field--full">
                      <span className="reg-label">Skill level <i>*</i></span>
                      <div className="reg-opts" role="radiogroup" aria-label="Skill level" id="grp-proficiency">
                        {SKILL_LEVELS.map((level) => (
                          <button type="button" key={level.id} role="radio" aria-checked={formData.proficiency === level.id}
                            className={`reg-opt ${formData.proficiency === level.id ? 'is-on' : ''}`}
                            onClick={() => handleSelect('proficiency', level.id)}>
                            <b>{level.label}</b><span>{level.desc}</span>
                          </button>
                        ))}
                      </div>
                      {fieldError('proficiency')}
                    </div>
                  )}

                  {selectedEvent.eventType !== 'doubles' && (
                    <div className="reg-field reg-field--full">
                      <span className="reg-label">How long have you been playing? <i>*</i></span>
                      <div className="reg-chips" role="radiogroup" aria-label="Playing experience" id="grp-duration">
                        {PLAYING_DURATIONS.map((time) => (
                          <button type="button" key={time} role="radio" aria-checked={formData.duration === time}
                            className={`reg-opt ${formData.duration === time ? 'is-on' : ''}`}
                            onClick={() => handleSelect('duration', time)}>
                            {time}
                          </button>
                        ))}
                      </div>
                      {fieldError('duration')}
                    </div>
                  )}

                  {selectedEvent.eventType !== 'doubles' && (
                    <div className="reg-field reg-field--full">
                      <label htmlFor="reg-heardFrom">How did you hear about RacketHeads Kochi? <i>*</i></label>
                      <select id="reg-heardFrom" className="reg-input" name="heardFrom" value={formData.heardFrom} onChange={handleChange} onBlur={handleBlur} aria-invalid={!!fieldErrors.heardFrom}>
                        <option value="" disabled>Select an option...</option>
                        <option value="Friend/Word of Mouth">Friend / Word of Mouth</option>
                        <option value="Instagram">Instagram</option>
                        <option value="Facebook">Facebook</option>
                        <option value="Other">Other</option>
                      </select>
                      {fieldError('heardFrom')}
                    </div>
                  )}
                </div>

                <div className="reg-submit">
                  {selectedEvent.eventType === 'doubles' && selectedEvent.isFull ? (
                    <div className="reg-full">
                      <b>Session is full</b>
                      All slots for this regular game session have been booked. Please choose another session.
                    </div>
                  ) : selectedEvent.requiresPayment !== false && !selectedEvent.isFull ? (
                    <div className="reg-fee"><small>Session pass fee</small><b>₹{selectedEvent.amount ?? 150}</b></div>
                  ) : null}

                  <button
                    type="submit"
                    className="reg-btn"
                    disabled={isLoading || (selectedEvent.eventType === 'doubles' && selectedEvent.isFull)}
                  >
                    {isLoading ? (
                      <><span className="reg-spin" style={{ width: 18, height: 18, borderWidth: 2, borderColor: 'rgba(255,255,255,.35)', borderTopColor: '#fff' }} />Locking in your spot...</>
                    ) : selectedEvent.eventType === 'doubles' && selectedEvent.isFull ? (
                      'Session full (registrations closed)'
                    ) : selectedEvent.isFull ? (
                      'Join waiting list'
                    ) : selectedEvent.requiresPayment !== false ? (
                      `Confirm & pay ₹${selectedEvent.amount ?? 150}`
                    ) : (
                      'Register for free'
                    )}
                  </button>
                  <p className="reg-note">Secure checkout via Razorpay (UPI, cards, net banking) · 24h cancellation refund policy</p>
                </div>
              </form>
            </div>

            <div className="reg-only-mobile">{essentials}{help}</div>
          </div>
        </div>
      )}
    </>
  );
}
