"use client";

import { useEffect, useState, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { upload } from "@vercel/blob/client";
import { Camera, CheckCircle, XCircle, RefreshCw, Loader2, Trophy, Clock, Phone, Zap, Download, Trash2, Save, Star, ChevronLeft, ChevronRight, Settings, CreditCard, AlertTriangle, Plus, QrCode, Search } from "lucide-react";
import AdminNav, { type AdminTab } from "@/components/AdminNav";
import { useAdminTheme, type ThemeChoice } from "@/components/admin/theme";
import SessionHeader from "@/components/SessionHeader";
import { sessionPhase } from "@/lib/sessionTime";
import AnalyticsView from "@/components/admin/AnalyticsView";
import Dialog, { Field, inputStyle, plainButton, primaryButton } from "@/components/admin/Dialog";
import EventsView from "@/components/admin/EventsView";
import FeedbackDetail from "@/components/admin/FeedbackDetail";
import FeedbackGraphs from "@/components/admin/FeedbackGraphs";
import { ViewTabs, short } from "@/components/admin/charts";
import PlayersView from "@/components/admin/PlayersView";
import AdminLoader from "@/components/AdminLoader";
import ContactPlayer, { readContacts } from "@/components/ContactPlayer";
import SmoothScroll from "@/components/SmoothScroll";
import VideoPlayer, { getInstagramReelId, InstagramIcon } from "@/components/VideoPlayer";

type RosterItem = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  proficiency?: string;
  duration?: string;
  shoes?: string;
  checkInTime: string | null;
  status: "Checked In" | "Pending";
  registrationStatus?: "Confirmed" | "Waitlisted";
  paymentStatus?: "Paid" | "Pending" | "Failed";
};

type EventItem = {
  id: string;
  name: string;
  date: string;
  participantLimit: number;
  time?: string;
  venue?: string;
  requiresPayment?: boolean;
  amount?: number;
  confirmedCount?: number;
  waitlistedCount?: number;
  eventType?: 'community' | 'doubles';
  isActive: boolean;
  isFeedbackOpen?: boolean;
  createdAt: string;
};

export default function AdminApp() {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [theme, setTheme] = useAdminTheme();

  useEffect(() => {
    document.title = "RacketHeads Kochi | Admin Portal";
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setIsAuthenticated(Boolean(data?.authenticated));
        }
      })
      .catch(() => {
        if (active) setIsAuthenticated(false);
      })
      .finally(() => {
        if (active) setIsLoadingAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } catch {}
    setIsAuthenticated(false);
  };

  return (
    <>
      <AdminLoader loading={isLoadingAuth} />
      {!isLoadingAuth && (isAuthenticated
        ? <AdminPortal activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} theme={theme} setTheme={setTheme} />
        : <LoginView onLogin={() => setIsAuthenticated(true)} />)}
    </>
  );
}


function AdminPortal({ activeTab, setActiveTab, onLogout, theme, setTheme }: { activeTab: AdminTab; setActiveTab: (tab: AdminTab) => void; onLogout: () => void; theme: ThemeChoice; setTheme: (t: ThemeChoice) => void }) {
  return (
    <>
    <SmoothScroll />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800;900&display=swap" precedence="default" />
    <div className="rh-admin min-h-screen bg-[#F6F5F9] text-slate-900 selection:bg-[#ECD975]/60 pb-20 lg:pb-0">
      <AdminNav active={activeTab} onSelect={setActiveTab} onLogout={onLogout} theme={theme} setTheme={setTheme} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {activeTab === "dashboard" && <DashboardView onOpenTab={setActiveTab} />}
        {activeTab === "scanner" && <ScannerView />}
        {activeTab === "events" && <EventsView />}
        {activeTab === "gallery" && <GalleryView />}
        {activeTab === "master" && <PlayersView />}
        {activeTab === "feedback" && <FeedbackView />}
        {activeTab === "analytics" && <AnalyticsView />}
      </main>
    </div>
    </>
  );
}

function LoginView({ onLogin }: { onLogin: () => void }) {
  const [pin, setPin] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim() || submitting) return;
    setSubmitting(true);
    setErrorMessage("");
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        onLogin();
      } else {
        setErrorMessage(data.error || "Incorrect PIN. Please try again.");
        setPin("");
      }
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-multiply pointer-events-none" />
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-brand-purple/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-sm bg-white/90 backdrop-blur-xl border border-white/50 rounded-[2.5rem] p-8 shadow-[0_8px_40px_rgba(58,26,93,0.04)] animate-in fade-in zoom-in-95 duration-300 relative z-10">
        <img src="/assets/logo-web.webp" alt="RacketHeads Kochi" width={700} height={383} className="w-44 h-auto mx-auto mb-6" />
        <h1 className="text-2xl font-black text-center text-brand-purple mb-2 tracking-tight">Admin Access</h1>
        <p className="text-center text-brand-purple/70 mb-8 text-sm font-medium">
          Please enter your secure PIN to access the management portal.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setErrorMessage("");
              }}
              placeholder="••••"
              disabled={submitting}
              className={`w-full bg-white border ${errorMessage ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : "border-brand-purple/20 focus:border-brand-purple focus:ring-brand-purple/10"} rounded-2xl px-4 py-4 text-center text-2xl font-mono text-brand-purple placeholder:text-brand-purple/30 focus:outline-none focus:ring-4 transition-all shadow-inner font-bold disabled:opacity-60`}
              autoFocus
            />
            {errorMessage && (
              <p className="text-rose-500 text-sm font-semibold text-center mt-3 animate-in slide-in-from-top-1">
                {errorMessage}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting || !pin.trim()}
            className="w-full bg-brand-purple hover:bg-[#2A1244] disabled:opacity-60 text-white font-bold py-4 px-4 rounded-2xl transition-all shadow-[0_8px_20px_rgba(58,26,93,0.25)] hover:shadow-[0_12px_25px_rgba(58,26,93,0.35)] hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              "Unlock App"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

function ScannerView() {
  const [scanStatus, setScanStatus] = useState<"idle" | "scanning" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [participantName, setParticipantName] = useState("");
  const [playerInfo, setPlayerInfo] = useState<{phone?: string, proficiency?: string, duration?: string, shoes?: string} | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    if (!scannerRef.current) {
      scannerRef.current = new Html5Qrcode("reader");
    }

    const startScanner = async () => {
      try {
        await scannerRef.current?.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
          onScanSuccess,
          onScanFailure
        );
      } catch (err: any) {
        if (err?.toString().includes("already under transition")) return;
        setScanStatus("error");
        setMessage("Camera access denied or unavailable.");
      }
    };

    startScanner();

    return () => {
      try {
        if (scannerRef.current?.isScanning) {
          scannerRef.current.stop().catch(() => {});
        }
      } catch (e) {}
    };
  }, []);

  const onScanSuccess = async (decodedText: string) => {
    if (scanStatus === "scanning" || scanStatus === "success") return;
    
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.pause();
    }

    setScanStatus("scanning");
    setMessage("Processing ticket...");

    try {
      const response = await fetch('/api/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrId: decodedText }), // eventId inferred by backend
      });

      const result = await response.json();

      if (result.success) {
        setScanStatus("success");
        setParticipantName(result.name || "Participant");
        setPlayerInfo({
          phone: result.phone,
          proficiency: result.proficiency,
          duration: result.duration,
          shoes: result.shoes
        });
        setMessage(result.message || "Check-in successful");
      } else {
        setScanStatus("error");
        setMessage(result.error || "Invalid ticket");
      }
    } catch (err) {
      setScanStatus("error");
      setMessage("Network error. Try again.");
    }
  };

  const onScanFailure = () => {};

  const resumeScanning = async () => {
    setScanStatus("idle");
    setMessage("");
    setParticipantName("");
    setPlayerInfo(null);
    if (scannerRef.current?.getState() === 3) {
      await scannerRef.current.resume();
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">QR Scanner</h2>
        <p className="text-slate-500 text-sm font-medium mt-1">
          Point camera at participant's digital ticket
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="relative">
          <div id="reader" className="w-full min-h-[300px] bg-slate-900"></div>

          {scanStatus !== "idle" && (
            <div className="absolute inset-0 z-10 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-200">
              {scanStatus === "scanning" && (
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-brand-purple/10 rounded-full flex items-center justify-center mb-4">
                    <Loader2 className="w-8 h-8 text-brand-purple animate-spin" />
                  </div>
                  <h3 className="text-xl font-bold text-brand-purple mb-1">Verifying</h3>
                  <p className="text-brand-purple/70 font-medium">{message}</p>
                </div>
              )}

              {scanStatus === "success" && (
                <div className="flex flex-col items-center text-center w-full max-w-sm">
                  <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-4 border border-emerald-100 shadow-sm">
                    <CheckCircle className="w-10 h-10 text-emerald-500" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-1">{participantName}</h3>
                  <p className="text-emerald-600 font-bold mb-6 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100">{message}</p>
                  
                  {playerInfo && (
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 w-full mb-6 text-left grid grid-cols-2 gap-y-4 gap-x-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-slate-500 mb-1"><Phone className="w-3.5 h-3.5"/> <span className="text-xs font-bold uppercase tracking-wider">Phone</span></div>
                        <span className="text-slate-800 font-semibold">{playerInfo.phone || 'N/A'}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-slate-500 mb-1"><Trophy className="w-3.5 h-3.5"/> <span className="text-xs font-bold uppercase tracking-wider">Skill</span></div>
                        <span className="text-slate-800 font-semibold">{playerInfo.proficiency || 'N/A'}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-slate-500 mb-1"><Clock className="w-3.5 h-3.5"/> <span className="text-xs font-bold uppercase tracking-wider">Experience</span></div>
                        <span className="text-slate-800 font-semibold">{playerInfo.duration || 'N/A'}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-slate-500 mb-1"><Zap className="w-3.5 h-3.5"/> <span className="text-xs font-bold uppercase tracking-wider">Shoes</span></div>
                        <span className="text-slate-800 font-semibold">{playerInfo.shoes || 'N/A'}</span>
                      </div>
                    </div>
                  )}

                  <button onClick={resumeScanning} className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-2xl py-4 font-bold transition-all shadow-md">
                    Scan Next Ticket
                  </button>
                </div>
              )}

              {scanStatus === "error" && (
                <div className="flex flex-col items-center text-center">
                  <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-4 border border-rose-100 shadow-sm">
                    <XCircle className="w-10 h-10 text-rose-500" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Invalid Ticket</h3>
                  <p className="text-rose-600 font-bold mb-8 bg-rose-50 px-3 py-1 rounded-lg border border-rose-100">{message}</p>
                  
                  <button onClick={resumeScanning} className="mt-4 px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors shadow-sm">
                    Try Again
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="p-5 bg-slate-50 border-t border-slate-100 text-center rounded-b-[2.5rem]">
          <p className="text-sm font-medium text-slate-500">Position the QR code within the frame</p>
        </div>
      </div>
    </div>
  );
}

type RosterFilter = "all" | "due" | "arrived" | "waiting";
const ROSTER_FILTERS: { id: RosterFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "due", label: "To arrive" },
  { id: "arrived", label: "Checked in" },
  { id: "waiting", label: "Waiting list" },
];
const rosterTool = "h-10 px-2 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 sm:border-transparent text-sm font-semibold text-[#3B2470] hover:bg-slate-100 transition-colors disabled:opacity-60";

function DashboardView({ onOpenTab }: { onOpenTab: (tab: AdminTab) => void }) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [roster, setRoster] = useState<RosterItem[]>([]);
  const [filter, setFilter] = useState<RosterFilter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({ name: "", email: "", phone: "" });
  const [isAdding, setIsAdding] = useState(false);
  const [sendingEmailPlayerId, setSendingEmailPlayerId] = useState<string | null>(null);
  const [paymentLinkPlayerId, setPaymentLinkPlayerId] = useState<string | null>(null);
  const [promotingPlayerId, setPromotingPlayerId] = useState<string | null>(null);
  const [isReconcileModalOpen, setIsReconcileModalOpen] = useState(false);
  const [reconcilePayments, setReconcilePayments] = useState<any[]>([]);
  const [isFetchingReconcile, setIsFetchingReconcile] = useState(false);
  const [importingPaymentId, setImportingPaymentId] = useState<string | null>(null);

  const fetchReconcilePayments = async () => {
    setIsFetchingReconcile(true);
    try {
      const res = await fetch('/api/admin/reconcile-payments');
      const data = await res.json();
      if (data.success) {
        setReconcilePayments(data.payments);
      }
    } catch (err) {
      console.error('Failed to fetch payments for reconciliation', err);
    } finally {
      setIsFetchingReconcile(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch(`/api/events?t=${Date.now()}`);
      const data = await res.json();
      if (data.success && data.events.length > 0) {
        setEvents(data.events);
        // start on the session happening now, else the next one coming up, else the latest
        const next = [...data.events].reverse().find((e: EventItem) => ["live", "upcoming"].includes(sessionPhase(e.date, e.time)));
        setSelectedEventId((next ?? data.events[0]).id);
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load events.");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchRoster = async () => {
    if (!selectedEventId) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/roster?eventId=${selectedEventId}&t=${Date.now()}`);
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setRoster(data);
    } catch (err) {
      console.error(err);
      setError("Could not load roster. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      fetchRoster();
    }
  }, [selectedEventId]);

  const sendPaymentLink = async (person: RosterItem) => {
    const amount = currentEvent?.amount ?? 150;
    if (!confirm(`Send payment link email to ${person.name} (${person.email})?\n\nThey will receive an email to pay ₹${amount} via Razorpay to confirm their spot.`)) return;
    setPaymentLinkPlayerId(person.id);
    try {
      const res = await fetch('/api/admin/send-payment-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ playerId: person.id, eventId: selectedEventId })
      });
      const data = await res.json();
      if (data.success) {
        if (navigator.clipboard && data.checkoutLink) {
          try { await navigator.clipboard.writeText(data.checkoutLink); } catch (_) {}
        }
        alert(`Payment link emailed to ${person.email}!\n\nLink copied to clipboard:\n${data.checkoutLink}\n\n(You can also share this directly on WhatsApp)`);
      } else {
        alert(`Failed to send payment link: ${data.error}`);
      }
    } catch (e: any) {
      alert(`Failed to send payment link: ${e.message}`);
    } finally {
      setPaymentLinkPlayerId(null);
    }
  };

  const directConfirm = async (person: RosterItem) => {
    const confirmed = confirm(
      `Directly confirm ${person.name} without online payment?\n\n` +
      `• Promotes status to Confirmed\n` +
      `• Marks payment as Paid (Cash / Offline)\n` +
      `• Instantly emails check-in QR code ticket\n\n` +
      `Click OK to proceed, or Cancel to abort.`
    );
    if (!confirmed) return;

    setPromotingPlayerId(person.id);
    try {
      const res = await fetch('/api/promote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ playerId: person.id, eventId: selectedEventId, markPaid: true })
      });
      if (res.ok) {
        fetchRoster();
        alert(`${person.name} has been confirmed and their QR ticket was emailed!`);
      } else {
        const text = await res.text();
        alert(`Failed to confirm player: ${text}`);
      }
    } catch (e: any) {
      alert(`Failed to confirm player: ${e.message}`);
    } finally {
      setPromotingPlayerId(null);
    }
  };

  const resendTicket = async (person: RosterItem) => {
    if (!confirm(`Resend confirmation email with QR code ticket to ${person.name} (${person.email})?`)) return;
    setSendingEmailPlayerId(person.id);
    try {
      const res = await fetch('/api/admin/resend-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ playerId: person.id, eventId: selectedEventId })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Email sent successfully to ${person.email}!`);
      } else {
        alert(`Failed to send email: ${data.error}`);
      }
    } catch (e: any) {
      alert(`Failed to send email: ${e.message}`);
    } finally {
      setSendingEmailPlayerId(null);
    }
  };

  const removePlayer = async (person: RosterItem) => {
    if (!confirm(`Are you sure you want to remove ${person.name} from this event?`)) return;
    try {
      const res = await fetch('/api/delete-participant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ playerId: person.id, eventId: selectedEventId })
      });
      if (res.ok) {
        fetchRoster();
      } else {
        const text = await res.text();
        alert(`Failed to remove player: ${text}`);
      }
    } catch (e: any) {
      alert(`Failed to remove player: ${e.message}`);
    }
  };

  const confirmed = roster.filter((r) => r.registrationStatus !== "Waitlisted");
  const waiting = roster.filter((r) => r.registrationStatus === "Waitlisted");
  const arrived = confirmed.filter((r) => r.status === "Checked In");
  const groups: Record<RosterFilter, RosterItem[]> = { all: roster, due: confirmed.filter((r) => r.status !== "Checked In"), arrived, waiting };
  const wanted = search.trim().toLowerCase();
  const wantedDigits = wanted.replace(/\D/g, "");
  const shown = groups[filter].filter((p) =>
    !wanted || p.name.toLowerCase().includes(wanted) || p.email.toLowerCase().includes(wanted) ||
    (wantedDigits.length >= 3 && (p.phone ?? "").replace(/\D/g, "").includes(wantedDigits)));
  const currentEvent = events.find(e => e.id === selectedEventId);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {currentEvent ? (
        <SessionHeader
          events={events}
          event={currentEvent}
          onSelect={(id) => { if (id === selectedEventId) return; setFilter("all"); setSearch(""); setRoster([]); setSelectedEventId(id); }}
          confirmed={confirmed.length}
          waiting={waiting.length}
          checkedIn={arrived.length}
        />
      ) : !loading && !error && (
        <section className="bg-[#24134A] text-white rounded-2xl p-7 sm:p-10">
          <h1 className="rh-title text-3xl sm:text-4xl leading-tight">No sessions yet</h1>
          <p className="text-white/75 mt-2 mb-6">Create your first session and players can start registering.</p>
          <button type="button" onClick={() => onOpenTab("events")} className="h-12 px-5 inline-flex items-center gap-2 rounded-xl bg-[#ECD975] hover:bg-[#F3E59A] text-[#24134A] text-[15px] font-bold transition-colors">
            <Plus className="w-5 h-5" /> Create a session
          </button>
        </section>
      )}

      {error ? (
        <div className="mt-5 p-6 bg-white border border-rose-200 rounded-2xl text-center">
          <XCircle className="w-9 h-9 text-rose-500 mx-auto mb-3" />
          <p className="text-rose-700 font-semibold">{error}</p>
          <button type="button" onClick={() => (selectedEventId ? fetchRoster() : fetchEvents())} className="mt-4 h-10 px-4 rounded-lg border border-slate-200 text-sm font-semibold text-[#3B2470] hover:bg-slate-50">Try again</button>
        </div>
      ) : currentEvent && (
        <section aria-label="Players" className="mt-5 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 flex flex-wrap items-center gap-x-2 gap-y-3">
            <h2 className="text-lg font-bold text-[#24134A] mr-auto">Players</h2>
            <button type="button" onClick={() => setIsAddModalOpen(true)} className="sm:order-last h-10 px-4 inline-flex items-center gap-1.5 rounded-lg bg-[#3B2470] hover:bg-[#24134A] text-white text-sm font-semibold transition-colors">
              <Plus className="w-4 h-4" /> Add player
            </button>
            <div className="w-full sm:w-auto grid grid-cols-3 sm:flex gap-2 sm:gap-1">
              <button type="button" onClick={fetchRoster} disabled={loading} className={rosterTool}>
                <RefreshCw className={`w-4 h-4 hidden sm:block ${loading ? "animate-spin" : ""}`} /> Refresh
              </button>
              <button type="button" onClick={() => { fetchReconcilePayments(); setIsReconcileModalOpen(true); }} title="Match online payments to players" className={rosterTool}>
                <CreditCard className="w-4 h-4 hidden sm:block" /> Payments
              </button>
              <a href={`/api/admin/export?eventId=${selectedEventId}`} title="Player list (CSV) and QR codes" className={rosterTool}>
                <Download className="w-4 h-4 hidden sm:block" /> Download
              </a>
            </div>
          </div>
          <div className="px-4 sm:px-6 border-b border-slate-200 flex flex-col-reverse lg:flex-row lg:items-end justify-between gap-x-6 gap-y-2">
            <div role="group" aria-label="Show" className="flex gap-2.5 min-[400px]:gap-4 sm:gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {ROSTER_FILTERS.map(({ id, label }) => (
                <button key={id} type="button" onClick={() => setFilter(id)} aria-pressed={filter === id}
                  className={`h-11 shrink-0 border-b-[3px] text-[13px] sm:text-sm font-semibold whitespace-nowrap transition-colors ${filter === id ? "border-[#3B2470] text-[#24134A]" : "border-transparent text-slate-500 hover:text-[#24134A]"}`}>
                  {label} <span className="tabular-nums font-medium">{groups[id].length}</span>
                </button>
              ))}
            </div>
            <label className="relative block lg:w-72 lg:mb-2.5">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search players" placeholder="Name, email or phone"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-base sm:text-sm placeholder:text-slate-500 focus:outline-none focus:border-[#3B2470] focus:ring-2 focus:ring-[#3B2470]/15" />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="block md:table w-full text-left text-sm">
              <thead className="hidden md:table-header-group text-slate-500 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3 font-medium text-[13px]">Player</th>
                  <th scope="col" className="px-6 py-3 font-medium text-[13px] hidden lg:table-cell">Details</th>
                  <th scope="col" className="px-6 py-3 font-medium text-[13px]">Status</th>
                  <th scope="col" className="px-6 py-3 font-medium text-[13px]">Contact</th>
                  <th scope="col" className="px-6 py-3 font-medium text-[13px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group divide-y divide-slate-100">
                {loading && roster.length === 0 ? (
                  <tr className="block md:table-row">
                    <td colSpan={5} className="block md:table-cell px-6 py-16 text-center">
                      <Loader2 className="w-10 h-10 text-brand-purple animate-spin mx-auto mb-4" />
                      <p className="text-brand-purple/70 font-medium">Loading participants...</p>
                    </td>
                  </tr>
                ) : shown.length === 0 ? (
                  <tr className="block md:table-row">
                    <td colSpan={5} className="block md:table-cell px-6 py-14 text-center text-slate-600 font-medium">
                      {roster.length === 0 ? "No one has registered for this session yet." : wanted ? `No player matches "${search.trim()}".` : "No players in this list."}
                    </td>
                  </tr>
                ) : (
                  shown.map((person) => {
                    const contacts = readContacts(person.email, person.phone);
                    const waitlisted = person.registrationStatus === "Waitlisted";
                    const takesPayment = currentEvent?.requiresPayment !== false && (currentEvent?.amount ?? 0) > 0;
                    const busy = paymentLinkPlayerId === person.id || promotingPlayerId === person.id;
                    return (
                    <tr key={person.id} className="flex flex-wrap gap-x-2 px-4 py-4 md:table-row hover:bg-slate-50/80 transition-colors">
                      <td className="grow basis-[60%] min-w-0 md:table-cell md:px-6 md:py-4 md:align-middle">
                        <div className="font-bold text-slate-800 text-base">{person.name}</div>
                        <div className="text-slate-500 text-xs font-medium mt-0.5 [overflow-wrap:anywhere]">{person.email}</div>
                      </td>
                      <td className="hidden lg:table-cell px-6 py-4 align-middle text-xs text-slate-500 font-medium leading-5">
                        <div className="text-slate-700">{person.phone || "No phone"}</div>
                        {[person.proficiency, person.duration].some((v) => v && v !== "Unknown") && (
                          <div>{[person.proficiency, person.duration].filter((v) => v && v !== "Unknown").join(" · ")}</div>
                        )}
                        {person.shoes && person.shoes !== "Unknown" && <div>Shoes: {person.shoes}</div>}
                      </td>
                      <td className="md:table-cell md:px-6 md:py-4 md:align-middle text-right md:text-left">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border whitespace-nowrap ${
                          waitlisted ? "bg-amber-50 text-amber-700 border-amber-200"
                            : person.status === "Checked In" ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${waitlisted ? "bg-amber-500" : person.status === "Checked In" ? "bg-emerald-500" : "bg-slate-400"}`} />
                          {waitlisted ? "Waiting list" : person.status === "Checked In" ? "Checked in" : "Confirmed"}
                        </span>
                        {person.checkInTime && !waitlisted && (
                          <div className="text-xs text-slate-500 font-medium mt-1">{new Date(person.checkInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                        )}
                        {takesPayment && (
                          <div className={`text-xs font-semibold mt-1 ${person.paymentStatus === "Paid" ? "text-emerald-700" : "text-amber-700"}`}>
                            {person.paymentStatus === "Paid" ? "Paid" : "Payment pending"}
                          </div>
                        )}
                      </td>
                      <td className="grow mt-3 md:mt-0 md:table-cell md:px-6 md:py-4 md:align-middle">
                        <ContactPlayer
                          name={person.name}
                          contacts={contacts}
                          subject={currentEvent ? `RacketHeads Kochi: ${currentEvent.name}` : "RacketHeads Kochi"}
                          message={`Hi ${person.name}, this is RacketHeads Kochi${currentEvent ? ` about ${currentEvent.name}` : ""}. `}
                        />
                      </td>
                      <td className="mt-3 md:mt-0 md:table-cell md:px-6 md:py-4 md:align-middle">
                        <div className="flex items-center justify-end gap-2">
                          {waitlisted && takesPayment && (
                            <button disabled={busy || !contacts.email} onClick={() => sendPaymentLink(person)} title={contacts.email ? "Email a payment link" : "Needs an email address"} className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-brand-purple text-xs font-bold whitespace-nowrap transition-colors disabled:opacity-50">
                              {paymentLinkPlayerId === person.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                              Payment link
                            </button>
                          )}
                          {waitlisted ? (
                            <button disabled={busy} onClick={() => directConfirm(person)} title="Give this player a confirmed spot" className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-brand-purple hover:bg-brand-purple-deep text-white text-xs font-bold whitespace-nowrap transition-colors disabled:opacity-50">
                              {promotingPlayerId === person.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                              Confirm
                            </button>
                          ) : (
                            <button disabled={sendingEmailPlayerId === person.id || !contacts.email} onClick={() => resendTicket(person)} title={contacts.email ? "Send the QR ticket again by email" : "Needs an email address"} className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-brand-purple text-xs font-bold whitespace-nowrap transition-colors disabled:opacity-50">
                              {sendingEmailPlayerId === person.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
                              Send ticket
                            </button>
                          )}
                          <button onClick={() => removePlayer(person)} title={`Remove ${person.name}`} aria-label={`Remove ${person.name}`} className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {isAddModalOpen && (
        <Dialog title="Add player" note="They get a confirmed spot, even if the session is full." onClose={() => setIsAddModalOpen(false)} clickAwayCloses={false}
          footer={<>
            <button type="button" onClick={() => setIsAddModalOpen(false)} className={plainButton}>Cancel</button>
            <button type="submit" form="add-player" disabled={isAdding} className={primaryButton}>{isAdding && <Loader2 className="w-4 h-4 animate-spin" />}Add player</button>
          </>}>
          <form id="add-player" onSubmit={async (e) => {
              e.preventDefault();
              setIsAdding(true);
              try {
                const res = await fetch('/api/admin/add-participant', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...addFormData, eventId: selectedEventId })
                });
                if (res.ok) {
                  setIsAddModalOpen(false);
                  setAddFormData({ name: "", email: "", phone: "" });
                  fetchRoster();
                } else {
                  const text = await res.text();
                  alert(`Failed to add player: ${text}`);
                }
              } catch (err: any) {
                alert(`Error: ${err.message}`);
              } finally {
                setIsAdding(false);
              }
            }} className="space-y-4">
            <Field label="Name"><input required value={addFormData.name} onChange={(e) => setAddFormData({ ...addFormData, name: e.target.value })} autoComplete="off" className={inputStyle} /></Field>
            <Field label="Email"><input required type="email" value={addFormData.email} onChange={(e) => setAddFormData({ ...addFormData, email: e.target.value })} autoComplete="off" className={inputStyle} /></Field>
            <Field label="Phone or WhatsApp (optional)"><input type="tel" value={addFormData.phone} onChange={(e) => setAddFormData({ ...addFormData, phone: e.target.value })} autoComplete="off" className={inputStyle} /></Field>
          </form>
        </Dialog>
      )}

      {isReconcileModalOpen && (
        <Dialog wide title="Payments" note="Online payments from Razorpay, checked against this player list, so a paid player is never missed." onClose={() => setIsReconcileModalOpen(false)}>
          <div className="space-y-3">
              {isFetchingReconcile ? (
                <div className="py-16 text-center">
                  <Loader2 className="w-10 h-10 text-brand-purple animate-spin mx-auto mb-3" />
                  <p className="text-sm font-medium text-slate-500">Fetching payments from Razorpay...</p>
                </div>
              ) : reconcilePayments.length === 0 ? (
                <div className="py-16 text-center text-slate-500 font-medium">
                  No captured payments found.
                </div>
              ) : (
                reconcilePayments.map((pay) => (
                  <div 
                    key={pay.id} 
                    className={`p-4 rounded-2xl border transition-all ${
                      pay.isLinked 
                        ? 'bg-slate-50/60 border-slate-200/70' 
                        : 'bg-amber-50/60 border-amber-200 shadow-sm'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-800 text-base">₹{pay.amount}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-slate-200/70 text-slate-700">
                            {pay.method}
                          </span>
                          {pay.isLinked ? (
                            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> Linked in DB {pay.existingPlayerId ? `(${pay.existingPlayerId})` : ''}
                            </span>
                          ) : (
                            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> Unlinked / Missing
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-slate-600 mt-1">
                          {pay.email || 'No Email'} • {pay.contact || 'No Phone'}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                          Payment: {pay.id} {pay.orderId ? `• Order: ${pay.orderId}` : ''} • {new Date(pay.createdAt).toLocaleString()}
                        </div>
                      </div>

                      {!pay.isLinked && (
                        <button
                          disabled={importingPaymentId === pay.id}
                          onClick={async () => {
                            if (!confirm(`Import payment ${pay.id} and confirm ticket for ${pay.email}?`)) return;
                            setImportingPaymentId(pay.id);
                            try {
                              const res = await fetch('/api/admin/reconcile-payments', {
                                method: 'POST',
                                headers: {
                                  'Content-Type': 'application/json'
                                },
                                body: JSON.stringify({
                                  paymentId: pay.id,
                                  eventId: selectedEventId,
                                  email: pay.email,
                                  phone: pay.contact,
                                  shouldEmail: true
                                })
                              });
                              const data = await res.json();
                              if (data.success) {
                                alert(data.message);
                                await fetchReconcilePayments();
                                await fetchRoster();
                              } else {
                                alert(`Failed to import: ${data.error}`);
                              }
                            } catch (e: any) {
                              alert(`Error importing payment: ${e.message}`);
                            } finally {
                              setImportingPaymentId(null);
                            }
                          }}
                          className="px-4 py-2 bg-brand-purple hover:bg-brand-purple/90 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50"
                        >
                          {importingPaymentId === pay.id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Importing...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" />
                              Import & Send Ticket
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
        </Dialog>
      )}
    </div>
  );
}

function GalleryView() {
  const [items, setItems] = useState<any[]>([]);
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  // Is file storage switched on? Without it, files over 4.5 MB can't be uploaded.
  const [storageReady, setStorageReady] = useState<boolean | null>(null);
  useEffect(() => {
    fetch('/api/upload/blob', { cache: 'no-store' }).then((r) => r.json()).then((d) => setStorageReady(Boolean(d?.ready))).catch(() => setStorageReady(null));
  }, []);
  const SERVER_LIMIT = 4.5 * 1024 * 1024;
  const tooBig = (f: File) => storageReady === false && f.size > SERVER_LIMIT;
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number; message: string; percentage?: number; loaded?: number; fileSize?: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [show, setShow] = useState<'all' | 'image' | 'video'>('all');
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [toDelete, setToDelete] = useState<string[] | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/gallery?t=${Date.now()}`);
      const data = await res.json();
      if (data.success) {
        setItems(data.items);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const processImageForUpload = async (file: File): Promise<File> => {
    const lower = file.name.toLowerCase();
    // iPhone photos are sometimes named .jpg, so check the contents as well as the name
    const head = new TextDecoder('latin1').decode(await file.slice(4, 12).arrayBuffer());
    const isHeic = /\.(heic|heif)$/.test(lower) || /^ftyp(heic|heix|hevc|heim|heis|mif1|msf1)/.test(head);

    if (isHeic) {
      // 1. Try native browser decode (supported in Safari, macOS Chrome with system decoder)
      try {
        const bitmap = await createImageBitmap(file);
        let { width, height } = bitmap;
        const maxDim = 2048;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(bitmap, 0, 0, width, height);
          bitmap.close();
          const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
          if (blob) {
            return new File([blob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), { type: 'image/jpeg' });
          }
        }
      } catch {
        // 2. Native decode failed, try heic2any fallback
        try {
          const heic2any = (await import('heic2any')).default;
          const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.85 });
          const blob = Array.isArray(converted) ? converted[0] : converted;
          return new File([blob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), { type: 'image/jpeg' });
        } catch (e) {
          // The server can't read this format either, so don't save a photo nobody can open
          console.warn('iPhone photo conversion failed:', e);
          throw new Error(`${file.name} is an iPhone photo that could not be converted. Save it as a JPG and try again.`);
        }
      }
    }

    // Standard web image: resize down to max 2048px to prevent huge payloads and fast upload
    const isWebImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/i.test(file.name);
    if (isWebImage) {
      return new Promise((resolve) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);
        img.onload = () => {
          URL.revokeObjectURL(objectUrl);
          let { width, height } = img;
          const maxDim = 2048;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(file);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve(file);
                return;
              }
              const cleanName = file.name.replace(/\.(png|webp)$/i, '.jpg');
              resolve(new File([blob], cleanName, { type: 'image/jpeg' }));
            },
            'image/jpeg',
            0.85
          );
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
        };
        img.src = objectUrl;
      });
    }

    return file;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url && files.length === 0) return;
    setAdding(true);

    if (files.length > 0) {
      const total = files.length;
      let successCount = 0;
      const errorList: string[] = [];

      for (let i = 0; i < total; i++) {
        const currentFile = files[i];
        const isVideo = currentFile.type.startsWith('video/') || /\.(mp4|webm|ogg|mov|m4v|avi)$/i.test(currentFile.name);
        // photos are made smaller before upload, so only videos are skipped here
        if (isVideo && tooBig(currentFile)) {
          errorList.push(`${currentFile.name}: ${(currentFile.size / 1048576).toFixed(1)} MB is over the 4.5 MB limit (file storage isn't set up yet)`);
          continue;
        }

        setUploadProgress({
          current: i + 1,
          total,
          message: `Optimizing ${i + 1}/${total}: ${currentFile.name}...`
        });

        try {
          let fileToUpload = currentFile;
          if (!isVideo) {
            fileToUpload = await processImageForUpload(currentFile);
          }

          setUploadProgress({
            current: i + 1,
            total,
            message: `Uploading ${i + 1}/${total}: ${fileToUpload.name}...`
          });

          // Clean filename and resolve MIME type
          const safeName = fileToUpload.name.replace(/[^a-zA-Z0-9._-]/g, '_');
          const ext = safeName.split('.').pop()?.toLowerCase() || '';
          const mimeMap: Record<string, string> = {
            mov: 'video/quicktime',
            mp4: 'video/mp4',
            webm: 'video/webm',
            m4v: 'video/mp4',
            jpg: 'image/jpeg',
            jpeg: 'image/jpeg',
            png: 'image/png',
            webp: 'image/webp',
            heic: 'image/heic',
            heif: 'image/heif',
          };
          const resolvedMime = (fileToUpload.type && fileToUpload.type !== 'application/octet-stream')
            ? fileToUpload.type
            : (mimeMap[ext] || 'application/octet-stream');

          // Upload file: Try direct Vercel Blob client upload first (streams up to 500MB directly from browser)
          let uploadedUrl = "";
          try {
            const newBlob = await upload(safeName, fileToUpload, {
              access: 'public',
              handleUploadUrl: '/api/upload/blob',
              contentType: resolvedMime,
              onUploadProgress: (progress) => {
                const pct = Math.round(progress.percentage);
                setUploadProgress({
                  current: i + 1,
                  total,
                  message: `Uploading ${i + 1}/${total}: ${safeName}`,
                  percentage: pct,
                  loaded: progress.loaded,
                  fileSize: progress.total
                });
              }
            });
            uploadedUrl = newBlob.url;
          } catch (blobErr: any) {
            console.warn("Direct blob upload error, checking fallback:", blobErr);
            // Only try /api/upload if file is <= 4.5MB
            if (fileToUpload.size <= 4.5 * 1024 * 1024) {
              const uploadRes = await fetch(`/api/upload?filename=${encodeURIComponent(safeName)}`, {
                method: 'POST',
                body: fileToUpload
              });

              if (!uploadRes.ok) {
                const errText = await uploadRes.text();
                let errMsg = `Upload failed (${uploadRes.status})`;
                try {
                  const parsed = JSON.parse(errText);
                  if (parsed.error) errMsg = parsed.error;
                } catch {
                  if (uploadRes.status === 413) {
                    errMsg = `File too large (${(fileToUpload.size / (1024 * 1024)).toFixed(1)}MB). Max 4.5MB.`;
                  }
                }
                throw new Error(errMsg);
              }

              const uploadData = await uploadRes.json();
              if (!uploadData.success || !uploadData.url) {
                throw new Error(uploadData.error || "Upload failed");
              }
              uploadedUrl = uploadData.url;
            } else {
              throw new Error(`Upload failed: ${blobErr.message || 'Direct upload error'}`);
            }
          }

          const fileCaption = alt
            ? (total > 1 ? `${alt} (${i + 1})` : alt)
            : currentFile.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");

          const galRes = await fetch('/api/gallery', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              url: uploadedUrl,
              alt: fileCaption,
              type: isVideo ? 'video' : 'image'
            })
          });

          const galData = await galRes.json();
          if (!galData.success) {
            throw new Error(galData.error || "Failed to save to gallery");
          }

          successCount++;
        } catch (fileErr: any) {
          console.error(`Error uploading ${currentFile.name}:`, fileErr);
          errorList.push(`${currentFile.name}: ${fileErr.message || 'Failed'}`);
        }
      }

      setUploadProgress(null);
      setFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setAlt("");
      await fetchItems();

      if (errorList.length === 0) {
        alert(`Successfully added ${successCount} item${successCount > 1 ? 's' : ''} to the gallery!`);
      } else if (successCount > 0) {
        alert(`Added ${successCount} item${successCount > 1 ? 's' : ''} successfully.\n\nFailed (${errorList.length}):\n${errorList.join('\n')}`);
      } else {
        alert(`Failed to add media:\n\n${errorList.join('\n')}`);
      }
    } else if (url) {
      try {
        const isVideo = !!getInstagramReelId(url) || /\.(mp4|webm|ogg|mov|m4v|avi)$/i.test(url);
        const galRes = await fetch('/api/gallery', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            url: url.trim(),
            alt: alt.trim(),
            type: isVideo ? 'video' : 'image'
          })
        });

        const data = await galRes.json();
        if (!data.success) {
          throw new Error(data.error || "Failed to add media URL");
        }

        setUrl("");
        setAlt("");
        await fetchItems();
      } catch (err: any) {
        console.error(err);
        alert(`Error adding media URL: ${err.message || 'Check console.'}`);
      }
    }

    setAdding(false);
  };

  // One request for any number of items, so deletes can't undo each other
  const deleteItems = async (ids: string[]) => {
    setDeleting(true);
    try {
      const res = await fetch('/api/gallery', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.error || `Delete failed (${res.status})`);
      setPicked(new Set());
      setToDelete(null);
      await fetchItems();
    } catch (err: any) {
      alert(err.message || 'Could not delete. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const togglePick = (id: string) => setPicked((now) => {
    const next = new Set(now);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const handleMove = async (index: number, direction: 'left' | 'right') => {
    const newItems = [...items];
    if (direction === 'left' && index > 0) {
      [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
    } else if (direction === 'right' && index < newItems.length - 1) {
      [newItems[index + 1], newItems[index]] = [newItems[index], newItems[index + 1]];
    } else {
      return;
    }
    
    setItems(newItems); // Optimistic UI update
    
    try {
      await fetch('/api/gallery/reorder', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orderedIds: newItems.map(i => i.id) })
      });
    } catch (err) {
      console.error(err);
      fetchItems(); // Revert on failure
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 mb-8">
        <h2 className="text-xl font-bold text-[#24134A] mb-5">Add media to gallery</h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end min-w-0">
            <div className="lg:col-span-2 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-bold text-slate-500">
                  Local Photos / Videos {files.length > 0 && <span className="text-brand-purple font-black">({files.length} selected)</span>}
                </label>
                {files.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFiles([]);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="text-xs text-rose-500 hover:text-rose-600 font-bold"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <input 
                ref={fileInputRef}
                type="file" 
                multiple
                accept="image/jpeg, image/png, image/webp, image/heic, image/heif, video/mp4, video/webm, video/quicktime, .mov, .heic, .heif, .jpg, .jpeg, .png, .webp"
                onChange={(e) => {
                  const selected = e.target.files ? Array.from(e.target.files) : [];
                  setFiles(selected);
                }}
                disabled={adding}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-[9px] font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-purple/20 text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-brand-purple/10 file:text-brand-purple hover:file:bg-brand-purple/20 cursor-pointer disabled:opacity-50" 
              />
            </div>
            <div className="lg:col-span-2 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-bold text-slate-500">OR Media / Reel URL</label>
                {getInstagramReelId(url) && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-pink-600 bg-pink-50 px-2 py-0.5 rounded-full border border-pink-200 animate-in fade-in">
                    <InstagramIcon className="w-3 h-3 text-[#E1306C]" /> Reel Detected
                  </span>
                )}
              </div>
              <input 
                type="url" 
                value={url} 
                onChange={e=>setUrl(e.target.value)} 
                placeholder="https://... or Instagram Reel link"
                disabled={files.length > 0 || adding}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-purple/20 disabled:opacity-50 text-sm" 
              />
            </div>
            <div className="lg:col-span-1 min-w-0">
              <label className="block text-sm font-bold text-slate-500 mb-1">Alt / Caption</label>
              <input 
                type="text" 
                value={alt} 
                onChange={e=>setAlt(e.target.value)} 
                placeholder="e.g. Action shot"
                disabled={adding}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-purple/20 text-sm disabled:opacity-50" 
              />
            </div>
            <div className="lg:col-span-1 min-w-0">
              <button disabled={adding || (!url && files.length === 0)} type="submit" className="w-full bg-brand-purple hover:bg-[#2A1244] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md disabled:opacity-50 text-sm flex items-center justify-center gap-1.5">
                {adding ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>
                      {uploadProgress ? (
                        uploadProgress.percentage !== undefined
                          ? `${uploadProgress.percentage}% • ${uploadProgress.current}/${uploadProgress.total}`
                          : `${uploadProgress.current}/${uploadProgress.total}`
                      ) : 'Uploading...'}
                    </span>
                  </>
                ) : files.length > 1 ? (
                  `Upload (${files.length})`
                ) : (
                  "Add Media"
                )}
              </button>
            </div>
          </div>

          {/* Selected files preview tray */}
          {files.length > 0 && (
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 animate-in fade-in slide-in-from-top-1">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-2">
                <span>
                  {files.length} file{files.length > 1 ? 's' : ''} selected: {files.filter(f => f.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(f.name)).length} video(s), {files.filter(f => !f.type.startsWith('video/') && !/\.(mp4|webm|mov|m4v)$/i.test(f.name)).length} photo(s)
                </span>
                <span>
                  {(files.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(1)} MB total
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                {files.map((f, i) => {
                  const isVid = f.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(f.name);
                  const isHeic = f.name.toLowerCase().endsWith('.heic') || f.name.toLowerCase().endsWith('.heif');
                  return (
                    <span key={i} className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 shadow-2xs">
                      <span className={`text-[10px] font-black uppercase px-1 py-0.5 rounded ${isVid ? 'bg-amber-100 text-amber-800' : isHeic ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-600'}`}>
                        {isVid ? 'Video' : isHeic ? 'HEIC' : 'Photo'}
                      </span>
                      <span className="truncate max-w-[130px] font-semibold">{f.name}</span>
                      <span className="text-[10px] text-slate-400">({(f.size / (1024 * 1024)).toFixed(1)}M)</span>
                      {!adding && (
                        <button
                          type="button"
                          onClick={() => {
                            const updated = files.filter((_, idx) => idx !== i);
                            setFiles(updated);
                            if (updated.length === 0 && fileInputRef.current) fileInputRef.current.value = "";
                          }}
                          className="text-slate-400 hover:text-rose-500 font-bold ml-1 hover:bg-slate-100 rounded-full w-4 h-4 flex items-center justify-center cursor-pointer"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>

              {(() => {
                const big = files.filter((f) => (f.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(f.name)) && tooBig(f));
                if (!big.length) return null;
                return (
                  <div role="alert" className="mt-3 text-[13px] text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-3 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold">{big.length === 1 ? 'This video is' : `${big.length} videos are`} over 4.5 MB and will be skipped:</p>
                      <ul className="list-disc pl-4">{big.map((f) => <li key={f.name + f.size}>{f.name}, {(f.size / 1048576).toFixed(1)} MB</li>)}</ul>
                      <p>Big videos need file storage, which isn&apos;t set up on the website&apos;s Vercel account yet. For now, post the video on Instagram and paste the Reel link in &ldquo;Media / Reel URL&rdquo;.</p>
                    </div>
                  </div>
                );
              })()}

              {files.some(f => f.size > 50 * 1024 * 1024) && (
                <div className="mt-2 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg p-2 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Large video(s) detected (over 50 MB each). Upload time will vary based on your internet connection's upload speed.
                  </span>
                </div>
              )}

              {uploadProgress && (
                <div className="mt-3 pt-3 border-t border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-brand-purple">
                    <span className="flex items-center gap-1.5 truncate">
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-brand-purple" />
                      <span className="truncate">{uploadProgress.message}</span>
                    </span>
                    {uploadProgress.percentage !== undefined && (
                      <span className="text-brand-purple shrink-0 font-black ml-2">
                        {uploadProgress.percentage}%
                      </span>
                    )}
                  </div>
                  {uploadProgress.percentage !== undefined && (
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-brand-purple h-full transition-all duration-150 rounded-full"
                        style={{ width: `${Math.max(2, Math.min(100, uploadProgress.percentage))}%` }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </form>
      </div>

      <GalleryList
        items={items} loading={loading} show={show} setShow={setShow}
        picked={picked} setPicked={setPicked} togglePick={togglePick}
        onDelete={(ids) => setToDelete(ids)} onMove={handleMove}
      />

      {toDelete && (
        <Dialog
          title={toDelete.length === 1 ? 'Delete this item?' : `Delete ${toDelete.length} items?`}
          note="They are removed from the website's gallery. This can't be undone."
          onClose={() => !deleting && setToDelete(null)}
          footer={<>
            <button type="button" onClick={() => setToDelete(null)} disabled={deleting} className={plainButton}>Cancel</button>
            <button type="button" onClick={() => deleteItems(toDelete)} disabled={deleting}
              className={`${primaryButton} !bg-rose-600 hover:!bg-rose-700`}>
              {deleting && <Loader2 className="w-4 h-4 animate-spin" />}Delete {toDelete.length === 1 ? '' : toDelete.length}
            </button>
          </>}>
          <p className="text-[15px] text-slate-700">
            {toDelete.length === 1 ? '1 item' : `${toDelete.length} items`} will be deleted
            {(() => { const v = items.filter((x) => toDelete.includes(x.id) && x.type === 'video').length; const ph = toDelete.length - v; return `: ${ph} photo${ph === 1 ? '' : 's'} and ${v} video${v === 1 ? '' : 's'}.`; })()}
          </p>
        </Dialog>
      )}
    </div>
  );
}

/** A photo or video tile picture. If the file can't be loaded (moved or deleted storage), says so. */
function GalleryThumb({ item }: { item: any }) {
  const [missing, setMissing] = useState(false);
  if (missing) return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-3 text-center bg-rose-50 text-rose-700">
      <AlertTriangle className="w-6 h-6" />
      <p className="text-[13px] font-semibold leading-snug">File can&apos;t be loaded</p>
      <p className="text-[12px] text-rose-600">It won&apos;t show on the website. You can delete it.</p>
    </div>
  );
  const cover = item.type === 'video' && /^\/media\/[^?#]+\.mp4$/i.test(item.url) ? item.url.replace(/\.mp4$/i, '.jpg') : '';
  if (cover) return <img src={cover} alt={item.alt || 'Gallery video'} className="w-full h-full object-cover" loading="lazy" decoding="async" onError={() => setMissing(true)} />;
  return item.type === 'video'
    ? <video src={`${item.url}#t=0.1`} preload="metadata" className="w-full h-full object-cover" muted playsInline onError={() => setMissing(true)} />
    : <img src={item.thumb || item.url} alt={item.alt || 'Gallery photo'} className="w-full h-full object-cover" loading="lazy" decoding="async" onError={() => setMissing(true)} />;
}

/** The dashboard's gallery list: filter photos / videos, tick items, delete one or many. */
function GalleryList({ items, loading, show, setShow, picked, setPicked, togglePick, onDelete, onMove }: {
  items: any[]; loading: boolean;
  show: 'all' | 'image' | 'video'; setShow: (v: 'all' | 'image' | 'video') => void;
  picked: Set<string>; setPicked: (s: Set<string>) => void; togglePick: (id: string) => void;
  onDelete: (ids: string[]) => void; onMove: (index: number, direction: 'left' | 'right') => void;
}) {
  const photos = items.filter((x) => x.type !== 'video').length;
  const videos = items.length - photos;
  const shown = items.filter((x) => show === 'all' || (show === 'video' ? x.type === 'video' : x.type !== 'video'));
  const pickedShown = shown.filter((x) => picked.has(x.id));
  const allPicked = shown.length > 0 && pickedShown.length === shown.length;

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
      <h2 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
        <Camera className="w-5 h-5 text-brand-purple" /> Current gallery ({items.length})
      </h2>

      <ViewTabs value={show} onChange={(v) => { setShow(v); setPicked(new Set()); }}
        options={[['all', `All ${items.length}`], ['image', `Photos ${photos}`], ['video', `Videos ${videos}`]]} />

      {!loading && shown.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <label className="flex items-center gap-3 min-h-11 cursor-pointer text-[15px] font-medium text-slate-800">
            <input type="checkbox" checked={allPicked} onChange={() => setPicked(allPicked ? new Set() : new Set(shown.map((x) => x.id)))}
              className="w-5 h-5 accent-[#3B2470]" />
            {pickedShown.length ? `${pickedShown.length} selected` : `Select all ${show === 'video' ? 'videos' : show === 'image' ? 'photos' : 'items'}`}
          </label>
          {pickedShown.length > 0 && (
            <button type="button" onClick={() => onDelete(pickedShown.map((x) => x.id))}
              className="h-11 px-5 inline-flex items-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[15px] font-semibold transition-colors">
              <Trash2 className="w-4 h-4" /> Delete selected ({pickedShown.length})
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : shown.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          {items.length === 0 ? 'The gallery is empty. Photos and videos you add above show on the website.' : `No ${show === 'video' ? 'videos' : 'photos'} yet.`}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {shown.map((item) => {
            const index = items.indexOf(item);
            const isInstagram = getInstagramReelId(item.url);
            const isPicked = picked.has(item.id);
            return (
              <div key={item.id} onClick={() => togglePick(item.id)}
                className={`relative group rounded-2xl overflow-hidden border aspect-square bg-slate-100 shadow-sm cursor-pointer transition-shadow ${isPicked ? 'border-[#3B2470] ring-[3px] ring-[#3B2470]' : 'border-slate-200'}`}>
                {isInstagram ? (
                  <div className="w-full h-full relative bg-slate-950">
                    <img src={`/api/gallery/ig-thumb?id=${isInstagram}`} alt="Instagram Reel" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                    <span className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/65 text-white text-[11px] font-bold">
                      <InstagramIcon className="w-3 h-3 text-pink-300" /> Reel
                    </span>
                  </div>
                ) : (
                  <GalleryThumb item={item} />
                )}

                {item.type === 'video' && !isInstagram && (
                  <span className="absolute bottom-2 left-2 z-10 pointer-events-none bg-black/65 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">Video</span>
                )}

                {/* tick box: always visible, so selecting works on phones too */}
                <span className={`absolute top-2 left-2 z-10 w-7 h-7 rounded-lg border-2 flex items-center justify-center shadow ${isPicked ? 'bg-[#3B2470] border-[#3B2470]' : 'bg-white/90 border-white'}`} aria-hidden="true">
                  {isPicked && <CheckCircle className="w-4 h-4 text-white" />}
                </span>
                <input type="checkbox" checked={isPicked} onChange={() => togglePick(item.id)} onClick={(e) => e.stopPropagation()}
                  aria-label={`Select ${item.alt || item.type}`} className="absolute top-2 left-2 z-20 w-7 h-7 opacity-0 cursor-pointer" />

                <button type="button" onClick={(e) => { e.stopPropagation(); onDelete([item.id]); }}
                  className="absolute top-2 right-2 z-20 w-9 h-9 rounded-lg bg-white/95 text-rose-600 hover:bg-rose-50 shadow flex items-center justify-center"
                  title="Delete" aria-label={`Delete ${item.alt || item.type}`}>
                  <Trash2 className="w-4 h-4" />
                </button>

                {show === 'all' && (
                  <div className="absolute bottom-2 right-2 z-20 flex gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button type="button" onClick={(e) => { e.stopPropagation(); onMove(index, 'left'); }} disabled={index === 0}
                      className="w-8 h-8 rounded-lg bg-white/95 text-slate-700 hover:bg-slate-100 shadow flex items-center justify-center disabled:opacity-30" title="Move earlier" aria-label="Move earlier">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); onMove(index, 'right'); }} disabled={index === items.length - 1}
                      className="w-8 h-8 rounded-lg bg-white/95 text-slate-700 hover:bg-slate-100 shadow flex items-center justify-center disabled:opacity-30" title="Move later" aria-label="Move later">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FeedbackView() {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFeedback, setSelectedFeedback] = useState<any | null>(null);
  const [filterEventId, setFilterEventId] = useState<string>("ALL");
  const [view, setView] = useState<"answers" | "graphs">("answers");
  const chosen = filterEventId === "ALL" ? feedbacks : feedbacks.filter(f => f.eventId === filterEventId);

  const [events, setEvents] = useState<any[]>([]);

  // Settings
  const [showSettings, setShowSettings] = useState(false);
  const [settingsText, setSettingsText] = useState('');
  const [settingsOptions, setSettingsOptions] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const loadSettings = async () => {
    try {
      const res = await fetch('/api/feedback/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        setSettingsText(data.settings.customQuestionText);
        setSettingsOptions(data.settings.customQuestionOptions.join(', '));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const optionsArray = settingsOptions.split(',').map(o => o.trim()).filter(Boolean);
      const res = await fetch('/api/feedback/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          settings: {
            customQuestionText: settingsText,
            customQuestionOptions: optionsArray
          }
        })
      });
      const data = await res.json();
      if (data.success) {
        alert('Settings saved successfully!');
        setShowSettings(false);
      } else {
        alert('Failed to save settings.');
      }
    } catch (err) {
      alert('Error saving settings');
    } finally {
      setSavingSettings(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fbRes, evRes] = await Promise.all([
          fetch(`/api/feedback?t=${Date.now()}`),
          fetch('/api/events')
        ]);
        
        const fbData = await fbRes.json();
        if (fbData.success) {
          setFeedbacks(fbData.feedbacks);
        }
        
        const evData = await evRes.json();
        if (evData.success) {
          setEvents(evData.events);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDeleteFeedback = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this feedback?')) return;
    try {
      const res = await fetch(`/api/feedback?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setFeedbacks(prev => prev.filter(f => f.id !== id));
        if (selectedFeedback?.id === id) {
          setSelectedFeedback(null);
        }
      } else {
        alert('Failed to delete feedback');
      }
    } catch (err) {
      alert('Error deleting feedback');
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="rh-title text-3xl sm:text-4xl leading-tight text-[#24134A]">Feedback</h1>
          {!loading && <p className="text-[15px] text-slate-600 mt-0.5">{chosen.length} {chosen.length === 1 ? "answer" : "answers"}</p>}
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              loadSettings();
              setShowSettings(true);
            }}
            className={`${plainButton} !px-4`}
          >
            <Settings className="w-4 h-4" /> Edit question
          </button>
          {!loading && feedbacks.length > 0 && (
            <select 
              value={filterEventId}
              onChange={(e) => setFilterEventId(e.target.value)}
              aria-label="Show feedback for" className={`${inputStyle} !w-auto min-w-0 flex-1 sm:flex-none`}
            >
              <option value="ALL">All events</option>
              {events.map(ev => (
                <option key={ev.id} value={ev.id}>{ev.name}, {short(ev.date)}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {feedbacks.length > 0 && <ViewTabs value={view} onChange={setView} options={[["answers", "Answers"], ["graphs", "Graphs"]]} />}

      {view === "graphs" && feedbacks.length > 0 ? <FeedbackGraphs feedbacks={chosen} events={events} /> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full py-12 text-center text-slate-500 font-bold">Loading feedbacks...</div>
        ) : feedbacks.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 font-bold">No feedback received yet.</div>
        ) : chosen.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-600">No feedback for this event yet.</div>
        ) : (
          chosen.map(fb => (
            <article key={fb.id} className="relative bg-white border border-slate-200 rounded-2xl p-5 flex flex-col hover:border-[#3B2470]/40 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[#24134A]">{fb.playerName || "Anonymous"}</h2>
                  <p className="text-sm text-slate-600">{[fb.eventName, new Date(fb.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })].filter(Boolean).join(", ")}</p>
                </div>
                <p className="shrink-0 flex items-center gap-1 text-sm font-bold text-[#24134A] tabular-nums"><Star className="w-4 h-4 fill-[#E8B931] text-[#E8B931]" aria-hidden="true" /> {fb.overallRating} of 5</p>
              </div>
              <p className="mt-3 mb-4 text-[15px] text-slate-700 line-clamp-3">{fb.enjoyedMost || fb.dynamicAnswer || fb.threeWords || "No comment."}</p>
              <div className="mt-auto flex items-center justify-between">
                {/* the button covers the whole card, so a click anywhere opens it */}
                <button type="button" onClick={() => setSelectedFeedback(fb)} aria-label={`Read feedback from ${fb.playerName || "Anonymous"}`} className="text-sm font-semibold text-[#3B2470] after:absolute after:inset-0 after:rounded-2xl">Read all</button>
                <button type="button" onClick={(e) => handleDeleteFeedback(e, fb.id)} title="Delete" aria-label={`Delete feedback from ${fb.playerName || "Anonymous"}`} className="relative z-10 w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))
        )}
      </div>}

      {selectedFeedback && <FeedbackDetail feedback={selectedFeedback} onClose={() => setSelectedFeedback(null)} />}

      {showSettings && (
        <Dialog title="Feedback question" note="The multiple-choice question players see in the feedback form." onClose={() => setShowSettings(false)} clickAwayCloses={false}
          footer={<>
            <button type="button" onClick={() => setShowSettings(false)} className={plainButton}>Cancel</button>
            <button type="button" onClick={handleSaveSettings} disabled={savingSettings} className={primaryButton}>{savingSettings && <Loader2 className="w-4 h-4 animate-spin" />}Save question</button>
          </>}>
          <div className="space-y-4">
            <Field label="Question"><input value={settingsText} onChange={(e) => setSettingsText(e.target.value)} className={inputStyle} /></Field>
            <Field label="Answers" help="Separate them with commas."><textarea rows={3} value={settingsOptions} onChange={(e) => setSettingsOptions(e.target.value)} className={`${inputStyle} !h-auto py-2.5 resize-none`} /></Field>
          </div>
        </Dialog>
      )}
    </div>
  );
}
