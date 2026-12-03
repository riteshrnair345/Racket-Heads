"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Html5Qrcode } from "html5-qrcode";
import { upload } from "@vercel/blob/client";
import { Camera, Users, CheckCircle, XCircle, RefreshCw, Loader2, Lock, LogOut, Trophy, Clock, Phone, Zap, Download, CalendarPlus, Database, Calendar, Trash2, Image as ImageIcon, ChevronDown, Edit2, Save, MessageSquare, Star, ChevronLeft, ChevronRight, BarChart3, MapPin, Settings, X, Mail, CreditCard, AlertTriangle, Copy } from "lucide-react";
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

type MasterDBItem = {
  id: string;
  name: string;
  email: string;
  phone: string;
  firstSeen: string;
  eventsAttended: number;
  totalRegistrations: number;
};

export default function WeekendBaddieApp() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "scanner" | "events" | "gallery" | "master" | "feedback" | "analytics">("dashboard");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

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

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand-purple animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginView onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-pink/20 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('/badminton-bg.png')] bg-cover bg-center bg-no-repeat opacity-[0.06] pointer-events-none mix-blend-multiply" />

      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <img src="/logo.jpg" alt="Logo" className="w-10 h-10 rounded-lg object-contain" />
              <h1 className="text-xl font-bold text-slate-800 tracking-tight hidden lg:block">
                RacketHeads Kochi
              </h1>
            </div>
            
            <nav className="flex items-center gap-2 sm:gap-4 overflow-x-auto scrollbar-hide pb-1">
              <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200/50 min-w-max">
                <button onClick={() => setActiveTab("dashboard")} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "dashboard" ? "bg-white text-brand-purple shadow-sm border border-brand-purple/20" : "text-brand-purple/60 hover:text-brand-purple hover:bg-brand-purple/5"}`}>
                  <Users className="w-4 h-4" /> <span className="hidden sm:inline">Dashboard</span>
                </button>
                <button onClick={() => setActiveTab("scanner")} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "scanner" ? "bg-white text-brand-purple shadow-sm border border-brand-purple/20" : "text-brand-purple/60 hover:text-brand-purple hover:bg-brand-purple/5"}`}>
                  <Camera className="w-4 h-4" /> <span className="hidden sm:inline">Scanner</span>
                </button>
                <button onClick={() => setActiveTab("events")} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "events" ? "bg-white text-brand-purple shadow-sm border border-brand-purple/20" : "text-brand-purple/60 hover:text-brand-purple hover:bg-brand-purple/5"}`}>
                  <Calendar className="w-4 h-4" /> <span className="hidden sm:inline">Events</span>
                </button>
                <button onClick={() => setActiveTab("gallery")} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "gallery" ? "bg-white text-brand-purple shadow-sm border border-brand-purple/20" : "text-brand-purple/60 hover:text-brand-purple hover:bg-brand-purple/5"}`}>
                  <ImageIcon className="w-4 h-4" /> <span className="hidden sm:inline">Gallery</span>
                </button>
                <button onClick={() => setActiveTab("master")} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "master" ? "bg-white text-brand-purple shadow-sm border border-brand-purple/20" : "text-brand-purple/60 hover:text-brand-purple hover:bg-brand-purple/5"}`}>
                  <Database className="w-4 h-4" /> <span className="hidden sm:inline">Master DB</span>
                </button>
                <button onClick={() => setActiveTab("feedback")} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "feedback" ? "bg-white text-brand-purple shadow-sm border border-brand-purple/20" : "text-brand-purple/60 hover:text-brand-purple hover:bg-brand-purple/5"}`}>
                  <MessageSquare className="w-4 h-4" /> <span className="hidden sm:inline">Feedback</span>
                </button>
                <button onClick={() => setActiveTab("analytics")} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "analytics" ? "bg-white text-brand-purple shadow-sm border border-brand-purple/20" : "text-brand-purple/60 hover:text-brand-purple hover:bg-brand-purple/5"}`}>
                  <BarChart3 className="w-4 h-4" /> <span className="hidden sm:inline">Analytics</span>
                </button>
              </div>
              <button onClick={handleLogout} title="Lock App" className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-full hover:bg-slate-100">
                <LogOut className="w-5 h-5" />
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {activeTab === "dashboard" && <DashboardView />}
        {activeTab === "scanner" && <ScannerView />}
        {activeTab === "events" && <EventsView />}
        {activeTab === "gallery" && <GalleryView />}
        {activeTab === "master" && <MasterDBView />}
        {activeTab === "feedback" && <FeedbackView />}
        {activeTab === "analytics" && <AnalyticsView />}
      </main>
    </div>
  );
}

function AnalyticsView() {
  const [data, setData] = useState<{ totalViews: number; topLocations: { location: string; count: number }[]; pendingDrafts: number; draftNames?: string[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-3xl p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-brand-purple" /> Traffic Analytics
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200/60 rounded-3xl p-6 shadow-sm flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Total Page Views</p>
            </div>
            <p className="text-5xl font-black text-emerald-900 tracking-tight">{data?.totalViews || 0}</p>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-200/60 rounded-3xl p-6 shadow-sm flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">Active Drafts</p>
            </div>
            <p className="text-5xl font-black text-amber-900 tracking-tight">{data?.pendingDrafts || 0}</p>
            <p className="text-[11px] text-amber-700/80 mt-2 font-semibold uppercase tracking-wider">People on payment screen</p>
            {data?.draftNames && data.draftNames.length > 0 && (
              <div className="mt-4 pt-4 border-t border-amber-200/50">
                <p className="text-[10px] font-bold text-amber-800/60 mb-2 uppercase tracking-widest">Names</p>
                <div className="flex flex-wrap gap-1.5">
                  {data.draftNames.map((name, idx) => (
                    <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-md bg-amber-200/50 text-amber-900 text-xs font-semibold border border-amber-300/50">
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-brand-purple" /> Top Locations
        </h3>
        {data?.topLocations?.length ? (
          <div className="bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50/80 border-b border-slate-200/60 text-slate-500 font-bold uppercase tracking-widest text-[11px]">
                <tr>
                  <th className="px-6 py-4">Location (City, Country)</th>
                  <th className="px-6 py-4 text-right">Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.topLocations.map((loc, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4.5 font-semibold text-slate-700">{loc.location}</td>
                    <td className="px-6 py-4.5 text-right font-black text-brand-purple">{loc.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center">
            <div className="w-12 h-12 bg-white rounded-full shadow-sm border border-slate-100 flex items-center justify-center mb-4">
              <MapPin className="w-5 h-5 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">No location data available yet.</p>
            <p className="text-slate-400 text-xs mt-1">Deploy to Vercel to start tracking locations automatically.</p>
          </div>
        )}
      </div>
    </div>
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
        <div className="w-14 h-14 rounded-2xl bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center mx-auto mb-6 shadow-sm">
          <Lock className="w-7 h-7 text-brand-purple" />
        </div>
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

function DashboardView() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [roster, setRoster] = useState<RosterItem[]>([]);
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
        const active = data.events.find((e: EventItem) => e.isActive);
        setSelectedEventId(active ? active.id : data.events[0].id);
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

  const checkedInCount = roster.filter(r => r.status === "Checked In").length;
  const currentEvent = events.find(e => e.id === selectedEventId);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-800 mb-2">
            Dashboard 👋
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            Select an event to view its roster.
          </p>
        </div>
        
        {events.length > 0 && (
          <div className="w-full md:w-64">
            <label className="block text-sm font-bold text-slate-500 mb-1 uppercase tracking-wider">Selected Event</label>
            <select 
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full bg-white border border-brand-purple/20 focus:border-brand-purple focus:ring-brand-purple/10 rounded-xl px-4 py-3 font-semibold text-brand-purple focus:outline-none focus:ring-2 transition-all shadow-sm"
            >
              {events.map(e => (
                <option key={e.id} value={e.id}>{e.name} {e.isActive ? '(Active)' : ''}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-[2rem] p-6 border border-brand-purple/10 shadow-[0_8px_30px_rgba(58,26,93,0.04)] flex items-center gap-5">
          <div className="w-14 h-14 bg-brand-purple/10 rounded-2xl flex items-center justify-center border border-brand-purple/20">
            <Users className="w-6 h-6 text-brand-purple" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Registered</p>
            <p className="text-3xl font-black text-slate-800">{roster.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-6 border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center gap-5">
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-100">
            <CheckCircle className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Checked In</p>
            <p className="text-3xl font-black text-slate-800">{checkedInCount}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 justify-center">
          <button
            onClick={fetchRoster}
            disabled={loading || !selectedEventId}
            className="flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-slate-50 disabled:opacity-50 text-brand-purple rounded-2xl font-bold transition-all border border-slate-200 shadow-sm"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin text-brand-purple" : "text-brand-purple/60"}`} />
            Refresh Roster
          </button>

          <button
            onClick={() => {
              if (selectedEventId) {
                window.location.href = `/api/admin/export?eventId=${selectedEventId}`;
              }
            }}
            disabled={!selectedEventId}
            className="flex items-center justify-center gap-2 px-6 py-4 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 text-emerald-700 rounded-2xl font-bold transition-all border border-emerald-100 shadow-sm"
          >
            <Download className="w-5 h-5" />
            Download CSV & QR Codes
          </button>
        </div>
      </div>

      {error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-[2rem] text-center shadow-sm">
          <XCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <p className="text-rose-600 font-bold">{error}</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-[2rem] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div className="px-6 py-5 border-b border-slate-100 bg-white flex flex-wrap justify-between items-center gap-3">
            <h2 className="text-lg font-black text-slate-800">Live Roster</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  fetchReconcilePayments();
                  setIsReconcileModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all border border-indigo-100 shadow-sm"
              >
                <CreditCard className="w-3.5 h-3.5" />
                Payment Audit
              </button>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-purple hover:bg-brand-purple/90 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                + Add Participant
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Participant</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs hidden md:table-cell">Details</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Status</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs hidden sm:table-cell">Check-in / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && roster.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center">
                      <Loader2 className="w-10 h-10 text-brand-purple animate-spin mx-auto mb-4" />
                      <p className="text-brand-purple/70 font-medium">Loading participants...</p>
                    </td>
                  </tr>
                ) : roster.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center text-slate-500 font-medium">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Users className="w-8 h-8 text-slate-400" />
                      </div>
                      No participants registered for this event yet.
                    </td>
                  </tr>
                ) : (
                  roster.map((person, i) => (
                    <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-5">
                        <div className="font-bold text-slate-800 text-base">{person.name}</div>
                        <div className="text-slate-500 text-xs font-medium mt-1">{person.email}</div>
                      </td>
                      <td className="px-6 py-5 hidden md:table-cell text-xs text-slate-500 font-medium space-y-1.5">
                        <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-indigo-400"/> <span className="text-slate-700">{person.phone || '-'}</span></div>
                        <div className="flex items-center gap-1.5"><Trophy className="w-3.5 h-3.5 text-amber-400"/> <span className="text-slate-700">{person.proficiency || '-'}</span></div>
                        <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-sky-400"/> <span className="text-slate-700">{person.duration || '-'}</span></div>
                        <div className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-emerald-400"/> <span className="text-slate-700">{person.shoes || '-'}</span></div>
                      </td>
                      <td className="px-6 py-5">
                        {person.registrationStatus === "Waitlisted" ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-600 border border-amber-100 shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                            Waitlisted
                          </span>
                        ) : person.status === "Checked In" ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Checked In
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200 shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                            Confirmed (Pending)
                          </span>
                        )}
                        {currentEvent?.requiresPayment !== false && (currentEvent?.amount ?? 0) > 0 && (
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide ${
                              person.paymentStatus === "Paid" 
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}>
                              {person.paymentStatus === "Paid" ? "✓ Paid" : "Payment Pending"}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-5 hidden sm:table-cell text-slate-600 font-medium text-sm">
                        {person.registrationStatus === "Waitlisted" ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              disabled={paymentLinkPlayerId === person.id || promotingPlayerId === person.id}
                              onClick={async () => {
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
                              }}
                              className="bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                              title="Email payment link to player (they pay online to confirm)"
                            >
                              {paymentLinkPlayerId === person.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <CreditCard className="w-3.5 h-3.5" />
                              )}
                              <span>Send Payment Link</span>
                            </button>

                            <button
                              disabled={paymentLinkPlayerId === person.id || promotingPlayerId === person.id}
                              onClick={async () => {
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
                              }}
                              className="bg-brand-purple/10 text-brand-purple hover:bg-brand-purple hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                              title="Directly confirm player and email ticket (Cash / Complimentary)"
                            >
                              {promotingPlayerId === person.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <CheckCircle className="w-3.5 h-3.5" />
                              )}
                              <span>Direct Confirm</span>
                            </button>
                          </div>
                        ) : person.checkInTime ? (
                          <span>{new Date(person.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                        <button
                          disabled={sendingEmailPlayerId === person.id}
                          onClick={async () => {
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
                          }}
                          className="ml-2 p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition-colors inline-flex items-center justify-center disabled:opacity-50"
                          title="Resend Ticket & Email"
                        >
                          {sendingEmailPlayerId === person.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                          ) : (
                            <Mail className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={async () => {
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
                          }}
                          className="ml-3 p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors inline-flex items-center justify-center"
                          title="Remove Participant"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsAddModalOpen(false)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
              <XCircle className="w-6 h-6" />
            </button>
            <h3 className="text-xl font-black text-brand-purple mb-1">Add Player Manually</h3>
            <p className="text-sm font-medium text-slate-500 mb-6">Force add a player to this event, bypassing limits.</p>
            
            <form onSubmit={async (e) => {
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
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1 block">Full Name</label>
                <input required type="text" value={addFormData.name} onChange={e => setAddFormData({...addFormData, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white transition-all font-medium text-slate-700" placeholder="John Doe" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1 block">Email</label>
                <input required type="email" value={addFormData.email} onChange={e => setAddFormData({...addFormData, email: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white transition-all font-medium text-slate-700" placeholder="john@example.com" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1 block">Phone (Optional)</label>
                <input type="text" value={addFormData.phone} onChange={e => setAddFormData({...addFormData, phone: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white transition-all font-medium text-slate-700" placeholder="+91 9876543210" />
              </div>
              
              <button disabled={isAdding} type="submit" className="w-full mt-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl transition-all shadow-sm flex justify-center items-center gap-2">
                {isAdding ? <Loader2 className="w-5 h-5 animate-spin" /> : <CalendarPlus className="w-5 h-5" />}
                {isAdding ? "Adding..." : "Add to Event Roster"}
              </button>
            </form>
          </div>
        </div>
      )}

      {isReconcileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-3xl p-6 sm:p-8 shadow-2xl relative max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsReconcileModalOpen(false)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
              <XCircle className="w-6 h-6" />
            </button>
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="w-6 h-6 text-brand-purple" />
                <h3 className="text-xl font-black text-brand-purple">Razorpay Payment Audit</h3>
              </div>
              <p className="text-sm font-medium text-slate-500">
                Audits real-time captured payments from Razorpay to detect and recover any transactions missing from the player roster.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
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
            
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setIsReconcileModalOpen(false)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EventsView() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [customTime, setCustomTime] = useState("");
  const [venue, setVenue] = useState("");
  const [customVenue, setCustomVenue] = useState("");
  const [requiresPayment, setRequiresPayment] = useState(true);
  const [amount, setAmount] = useState(150);
  const [limit, setLimit] = useState(28);
  const [waitlistThreshold, setWaitlistThreshold] = useState(6);
  const [eventType, setEventType] = useState<'community' | 'doubles'>('community');
  const [creating, setCreating] = useState(false);
  
  const VENUE_DATA: Record<string, { price: number; courts: number }> = {
    "Pro Badminton Academy": { price: 350, courts: 4 },
    "Prosmash Maradu": { price: 350, courts: 2 },
    "Play 2 Win Kadavanthra": { price: 350, courts: 4 },
    "Olympus Arena Thammanam": { price: 400, courts: 4 },
    "Fitness Soul Kakkanad": { price: 340, courts: 4 },
    "United Sports Center, Kakkanad": { price: 350, courts: 4 },
    "Tiger Sports Center, Kakkanad": { price: 350, courts: 4 },
    "Smash Arena, Kathrikadavu": { price: 350, courts: 4 },
    "Smash Arena": { price: 350, courts: 4 },
    "Feather Touch, Kathrikadavu": { price: 350, courts: 4 },
    "Feather Touch": { price: 350, courts: 4 }
  };

  useEffect(() => {
    const matchedVenueKey = Object.keys(VENUE_DATA).find(
      key => key.toLowerCase() === venue.toLowerCase()
    );
    
    if (matchedVenueKey) {
      const vData = VENUE_DATA[matchedVenueKey];
      setAmount(vData.price);
      if (eventType === 'doubles') {
        setLimit(vData.courts * 6);
      }
    }
  }, [venue, eventType]);
  
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{name: string, date: string, time: string, venue: string, participantLimit: number, waitlistThreshold: number, requiresPayment: boolean, amount: number, eventType: 'community' | 'doubles'}>({ name: "", date: "", time: "", venue: "", participantLimit: 0, waitlistThreshold: 6, requiresPayment: true, amount: 150, eventType: 'community' });

  const fetchEvents = async () => {
    try {
      const res = await fetch(`/api/events?t=${Date.now()}`);
      const data = await res.json();
      if (data.success) {
        setEvents(data.events);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalTime = time === "__custom__" ? customTime.trim() : time;
    const finalVenue = venue === "__custom__" ? customVenue.trim() : venue;
    if (!finalTime || !finalVenue) {
      alert("Please enter both a valid time and venue.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, date, time: finalTime, venue: finalVenue, requiresPayment, amount, participantLimit: limit, waitlistThreshold: eventType === 'doubles' ? 0 : waitlistThreshold, eventType, isActive: true })
      });
      if (res.ok) {
        setName("");
        setDate("");
        setTime("");
        setCustomTime("");
        setVenue("");
        setCustomVenue("");
        setRequiresPayment(true);
        setAmount(150);
        setLimit(28);
        setWaitlistThreshold(6);
        setEventType('community');
        fetchEvents();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (event: EventItem) => {
    try {
      await fetch('/api/events', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: event.id, isActive: !event.isActive })
      });
      fetchEvents();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleFeedbackActive = async (event: EventItem) => {
    try {
      await fetch('/api/events', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: event.id, isFeedbackOpen: !event.isFeedbackOpen })
      });
      fetchEvents();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSave = async (event: EventItem) => {
    try {
      const res = await fetch('/api/events', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          id: event.id, 
          name: editForm.name,
          date: editForm.date,
          time: editForm.time,
          venue: editForm.venue,
          requiresPayment: editForm.requiresPayment,
          amount: editForm.amount,
          participantLimit: editForm.participantLimit,
          waitlistThreshold: editForm.eventType === 'doubles' ? 0 : editForm.waitlistThreshold,
          eventType: editForm.eventType
        })
      });
      if (res.ok) {
        setEditingEventId(null);
        fetchEvents();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (event: EventItem) => {
    if (!window.confirm(`Are you sure you want to delete the event "${event.name}"?`)) return;
    try {
      await fetch(`/api/events?id=${event.id}`, {
        method: 'DELETE'
      });
      fetchEvents();
    } catch (err) {
      console.error(err);
    }
  };

  const selectedVenueData = venue ? VENUE_DATA[venue] : null;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 grid grid-cols-1 lg:grid-cols-12 gap-8 w-full items-start">
      
      {/* Left Column: Create Event Form */}
      <div className="lg:col-span-5 xl:col-span-4 min-w-0">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">Create Event</h2>
            <p className="text-xs text-slate-500 mt-0.5">Schedule a new badminton session.</p>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            
            {/* Session Type Segmented Control */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Session Type</label>
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setEventType('community');
                    setLimit(28);
                    setWaitlistThreshold(6);
                  }}
                  className={`py-2 px-3 rounded-lg transition-all text-center ${
                    eventType === 'community'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Community Session
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEventType('doubles');
                    const matchedVenueKey = Object.keys(VENUE_DATA).find(
                      key => key.toLowerCase() === venue.toLowerCase()
                    );
                    if (matchedVenueKey) {
                      setLimit(VENUE_DATA[matchedVenueKey].courts * 6);
                    } else {
                      setLimit(24);
                    }
                    setWaitlistThreshold(0);
                  }}
                  className={`py-2 px-3 rounded-lg transition-all text-center ${
                    eventType === 'doubles'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Doubles Match
                </button>
              </div>
            </div>

            {/* Event Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Event Name</label>
              <input
                required
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Sunday Morning Bash"
                className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all"
              />
            </div>

            {/* Date & Time (2 Cols) */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Date</label>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Time</label>
                <select
                  required
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all cursor-pointer"
                >
                  <option value="" disabled>Select time...</option>
                  <option value="6:00 AM - 8:00 AM">6:00 AM - 8:00 AM</option>
                  <option value="7:00 AM - 9:00 AM">7:00 AM - 9:00 AM</option>
                  <option value="8:00 AM - 10:00 AM">8:00 AM - 10:00 AM</option>
                  <option value="9:00 AM - 11:00 AM">9:00 AM - 11:00 AM</option>
                  <option value="5:00 PM - 7:00 PM">5:00 PM - 7:00 PM</option>
                  <option value="5:00 PM - 8:00 PM">5:00 PM - 8:00 PM</option>
                  <option value="6:00 PM - 8:00 PM">6:00 PM - 8:00 PM</option>
                  <option value="7:00 PM - 9:00 PM">7:00 PM - 9:00 PM</option>
                  <option value="8:00 PM - 10:00 PM">8:00 PM - 10:00 PM</option>
                  <option value="9:00 PM - 10:00 PM">9:00 PM - 10:00 PM</option>
                  <option value="9:00 PM - 11:00 PM">9:00 PM - 11:00 PM</option>
                  <option value="__custom__">+ Custom Time...</option>
                </select>
                {time === "__custom__" && (
                  <input
                    required
                    type="text"
                    value={customTime}
                    onChange={e => setCustomTime(e.target.value)}
                    placeholder="e.g. 4:30 PM - 6:30 PM"
                    className="mt-2 w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-brand-purple/30 rounded-xl px-3 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all"
                  />
                )}
              </div>
            </div>

            {/* Venue */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Venue</label>
              <select
                required
                value={venue}
                onChange={e => setVenue(e.target.value)}
                className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all cursor-pointer"
              >
                <option value="" disabled>Select a venue...</option>
                <option value="Pro Badminton Academy">Pro Badminton Academy</option>
                <option value="Prosmash Maradu">Prosmash Maradu</option>
                <option value="Play 2 Win Kadavanthra">Play 2 Win Kadavanthra</option>
                <option value="Olympus Arena Thammanam">Olympus Arena Thammanam</option>
                <option value="Fitness Soul Kakkanad">Fitness Soul Kakkanad</option>
                <option value="United Sports Center, Kakkanad">United Sports Center, Kakkanad</option>
                <option value="Tiger Sports Center, Kakkanad">Tiger Sports Center, Kakkanad</option>
                <option value="Smash Arena, Kathrikadavu">Smash Arena, Kathrikadavu</option>
                <option value="Feather Touch, Kathrikadavu">Feather Touch, Kathrikadavu</option>
                <option value="__custom__">+ Custom Venue Location...</option>
              </select>
              {venue === "__custom__" && (
                <input
                  required
                  type="text"
                  value={customVenue}
                  onChange={e => setCustomVenue(e.target.value)}
                  placeholder="e.g. XYZ Sports Arena, Edappally"
                  className="mt-2 w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-brand-purple/30 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all"
                />
              )}
              {selectedVenueData && (
                <p className="text-[11px] text-slate-500 font-medium mt-1">
                  {selectedVenueData.courts} courts • Standard rate: ₹{selectedVenueData.price}
                </p>
              )}
            </div>

            {/* Limits (2 Cols) */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Player Limit</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={limit || ''}
                  onChange={e => setLimit(e.target.value === '' ? 0 : parseInt(e.target.value))}
                  className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all"
                />
              </div>

              {eventType !== 'doubles' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Waitlist Threshold</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={waitlistThreshold || ''}
                    onChange={e => setWaitlistThreshold(e.target.value === '' ? 0 : parseInt(e.target.value))}
                    className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">Waitlist</label>
                  <div className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 flex items-center h-[38px]">
                    Not used in doubles
                  </div>
                </div>
              )}
            </div>

            {/* Requires Payment Toggle */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-700 block">Requires Payment</span>
                  <span className="text-[11px] text-slate-400">Collect fee upon registration</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRequiresPayment(!requiresPayment)}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus:outline-none ${
                    requiresPayment ? 'bg-brand-purple' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      requiresPayment ? 'translate-x-4' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {requiresPayment && (
                <div className="mt-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Fee Amount (₹)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-sm font-semibold text-slate-400">
                      ₹
                    </span>
                    <input
                      required
                      type="number"
                      min="0"
                      value={amount || ''}
                      onChange={e => setAmount(e.target.value === '' ? 0 : parseInt(e.target.value))}
                      className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl pl-7 pr-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              disabled={creating}
              type="submit"
              className="w-full bg-brand-purple hover:bg-[#2A1244] text-white font-semibold py-2.5 px-4 rounded-xl transition-all shadow-xs active:scale-[0.99] disabled:opacity-60 text-sm mt-3 flex items-center justify-center gap-2 cursor-pointer"
            >
              {creating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                "Create Event"
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Right Column: Active & Closed Events Tables */}
      <div className="lg:col-span-7 xl:col-span-8 min-w-0 space-y-6">
        {[
          { title: "Active Events", data: events.filter(e => e.isActive), isClosed: false },
          { title: "Closed Events", data: events.filter(e => !e.isActive), isClosed: true }
        ].map((group, groupIdx) => {
          if (group.isClosed && group.data.length === 0) return null;
          return (
            <div 
              key={groupIdx} 
              className={`bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs ${
                group.isClosed ? 'opacity-80 hover:opacity-100 transition-opacity' : ''
              }`}
            >
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900">{group.title}</h2>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {group.data.length}
                  </span>
                </div>
                {group.isClosed && (
                  <span className="text-xs text-slate-400 font-medium">Archived</span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/60 text-slate-500 border-b border-slate-100 text-xs">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Event Name</th>
                      <th className="px-5 py-3 font-semibold">Date & Time</th>
                      <th className="px-5 py-3 font-semibold">Venue</th>
                      <th className="px-5 py-3 font-semibold">Capacity</th>
                      <th className="px-5 py-3 font-semibold">Fee</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Feedback</th>
                      <th className="px-5 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-8 text-center text-slate-400 font-medium text-xs">
                          Loading events...
                        </td>
                      </tr>
                    ) : group.data.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-8 text-center text-slate-400 font-medium text-xs">
                          No {group.title.toLowerCase()} found.
                        </td>
                      </tr>
                    ) : (
                      group.data.map(event => (
                        <tr key={event.id} className="hover:bg-slate-50/50 transition-colors">
                          {editingEventId === event.id ? (
                            <>
                              <td className="px-5 py-3 space-y-1.5">
                                <input 
                                  type="text" 
                                  value={editForm.name} 
                                  onChange={e=>setEditForm({...editForm, name: e.target.value})} 
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-medium focus:ring-1 focus:ring-brand-purple" 
                                />
                                <select 
                                  value={editForm.eventType} 
                                  onChange={e=>setEditForm({...editForm, eventType: e.target.value as any})} 
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-medium focus:ring-1 focus:ring-brand-purple"
                                >
                                  <option value="community">Community</option>
                                  <option value="doubles">Doubles Match</option>
                                </select>
                              </td>
                              <td className="px-5 py-3 space-y-1.5">
                                <input 
                                  type="date" 
                                  value={editForm.date} 
                                  onChange={e=>setEditForm({...editForm, date: e.target.value})} 
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-medium focus:ring-1 focus:ring-brand-purple" 
                                />
                                <input 
                                  type="text" 
                                  value={editForm.time} 
                                  onChange={e=>setEditForm({...editForm, time: e.target.value})} 
                                  placeholder="Time" 
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-medium focus:ring-1 focus:ring-brand-purple" 
                                />
                              </td>
                              <td className="px-5 py-3">
                                <input 
                                  type="text" 
                                  value={editForm.venue} 
                                  onChange={e=>setEditForm({...editForm, venue: e.target.value})} 
                                  placeholder="Venue" 
                                  className="w-[120px] bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-medium focus:ring-1 focus:ring-brand-purple" 
                                />
                              </td>
                              <td className="px-5 py-3 space-y-1.5">
                                <input 
                                  type="number" 
                                  value={editForm.participantLimit || ''} 
                                  onChange={e=>setEditForm({...editForm, participantLimit: e.target.value === '' ? 0 : parseInt(e.target.value)})} 
                                  placeholder="Limit" 
                                  className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-medium focus:ring-1 focus:ring-brand-purple" 
                                  title="Participant Limit" 
                                />
                              </td>
                              <td className="px-5 py-3 space-y-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditForm({...editForm, requiresPayment: !editForm.requiresPayment})}
                                  className={`relative inline-flex h-4 w-8 items-center rounded-full transition-colors ${editForm.requiresPayment ? 'bg-brand-purple' : 'bg-slate-200'}`}
                                >
                                  <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${editForm.requiresPayment ? 'translate-x-4' : 'translate-x-0.5'}`} />
                                </button>
                                {editForm.requiresPayment && (
                                  <input 
                                    type="number" 
                                    value={editForm.amount || ''} 
                                    onChange={e=>setEditForm({...editForm, amount: e.target.value === '' ? 0 : parseInt(e.target.value)})} 
                                    placeholder="Amt" 
                                    className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-xs font-medium focus:ring-1 focus:ring-brand-purple" 
                                  />
                                )}
                              </td>
                              <td className="px-5 py-3"></td>
                              <td className="px-5 py-3"></td>
                              <td className="px-5 py-3 text-right space-x-2">
                                <button onClick={() => handleEditSave(event)} className="text-emerald-600 font-semibold text-xs hover:underline">Save</button>
                                <button onClick={() => setEditingEventId(null)} className="text-slate-400 font-semibold text-xs hover:underline">Cancel</button>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="px-5 py-3.5">
                                <div className="font-semibold text-slate-900">{event.name}</div>
                                <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                                  {event.eventType === 'doubles' ? 'Doubles Match' : 'Community Session'}
                                </div>
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap">
                                <div className="text-xs font-medium text-slate-800">{event.date}</div>
                                {event.time && <div className="text-[11px] text-slate-400 mt-0.5">{event.time}</div>}
                              </td>
                              <td className="px-5 py-3.5 text-xs text-slate-600">
                                {event.venue || '-'}
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap">
                                <div className="text-xs font-semibold text-slate-800">
                                  {event.confirmedCount ?? 0} <span className="text-slate-400 font-normal">/ {event.participantLimit}</span>
                                </div>
                                {event.eventType !== 'doubles' && (event.waitlistedCount ?? 0) > 0 && (
                                  <div className="text-[10px] text-amber-600 font-medium mt-0.5">
                                    {event.waitlistedCount} waitlisted
                                  </div>
                                )}
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap text-xs font-semibold text-slate-700">
                                {event.requiresPayment ?? true ? `₹${event.amount ?? 150}` : 'Free'}
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap">
                                <button
                                  onClick={() => toggleActive(event)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                                    event.isActive 
                                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/50' 
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                                  }`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${event.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                  {event.isActive ? 'Open' : 'Closed'}
                                </button>
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap">
                                <button
                                  onClick={() => toggleFeedbackActive(event)}
                                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                                    event.isFeedbackOpen 
                                      ? 'bg-purple-50 text-brand-purple hover:bg-purple-100 border border-purple-200/50' 
                                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200 border border-slate-200'
                                  }`}
                                >
                                  {event.isFeedbackOpen ? 'Live' : 'Off'}
                                </button>
                              </td>
                              <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-1">
                                  <button 
                                    onClick={() => {
                                      setEditingEventId(event.id);
                                      setEditForm({
                                        name: event.name, 
                                        date: event.date, 
                                        time: event.time || "",
                                        venue: event.venue || "",
                                        requiresPayment: event.requiresPayment ?? true,
                                        amount: event.amount ?? 150,
                                        participantLimit: event.participantLimit,
                                        waitlistThreshold: event.eventType === 'doubles' ? 0 : ((event as any).waitlistThreshold ?? 6),
                                        eventType: event.eventType || 'community'
                                      });
                                    }} 
                                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                                    title="Edit"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button 
                                    onClick={() => handleDelete(event)} 
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}



function MasterDBView() {
  const [db, setDb] = useState<MasterDBItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [sendEmail, setSendEmail] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const fetchDb = async () => {
    try {
      const res = await fetch('/api/master-db');
      const data = await res.json();
      if (Array.isArray(data)) {
        setDb(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDb();
  }, []);

  const handleOpenModal = async () => {
    setIsModalOpen(true);
    try {
      const res = await fetch(`/api/events?t=${Date.now()}`);
      const data = await res.json();
      if (data.success && data.events.length > 0) {
        setEvents(data.events);
        setSelectedEventId(data.events[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || selectedIds.size === 0) return;
    setIsImporting(true);
    try {
      const res = await fetch('/api/admin/import-participants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          eventId: selectedEventId,
          playerIds: Array.from(selectedIds),
          sendEmail
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setSelectedIds(new Set());
        setIsModalOpen(false);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setIsImporting(false);
    }
  };

  const toggleSelection = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleAll = () => {
    if (selectedIds.size === db.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(db.map(p => p.id)));
    }
  };

  const handleDeleteMaster = async (id: string, name: string) => {
    if (!window.confirm(`Are you SURE you want to completely remove ${name} from the Master Database? This will erase all their past event history.`)) return;
    
    try {
      const res = await fetch('/api/admin/delete-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: id })
      });
      const data = await res.json();
      if (data.success) {
        fetchDb();
      } else {
        alert(`Failed to delete: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-800 mb-2">
            Master Database
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            Complete history of all {db.length} registered players.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-[2rem] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs w-10 text-center">
                  <input
                    type="checkbox"
                    checked={db.length > 0 && selectedIds.size === db.length}
                    onChange={toggleAll}
                    className="w-4 h-4 text-brand-purple rounded border-slate-300 focus:ring-brand-purple"
                  />
                </th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Player</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Contact</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">First Seen</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Events Registered</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Events Attended</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-16 text-center">Loading...</td></tr>
              ) : (
                db.map(person => (
                  <tr key={person.id} className="hover:bg-slate-50/80 cursor-pointer" onClick={(e) => {
                    // Prevent double toggle if clicking the checkbox directly
                    if ((e.target as HTMLElement).tagName.toLowerCase() !== 'input') {
                      toggleSelection(person.id);
                    }
                  }}>
                    <td className="px-6 py-5 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(person.id)}
                        onChange={() => toggleSelection(person.id)}
                        className="w-4 h-4 text-brand-purple rounded border-slate-300 focus:ring-brand-purple"
                      />
                    </td>
                    <td className="px-6 py-5">
                      <div className="font-bold text-slate-800 text-base">{person.name}</div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-slate-700 font-medium">{person.phone}</div>
                      <div className="text-slate-500 text-xs">{person.email}</div>
                    </td>
                    <td className="px-6 py-5 text-slate-600 font-medium text-sm">
                      {new Date(person.firstSeen).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-5 text-slate-800 font-bold text-center">
                      {person.totalRegistrations}
                    </td>
                    <td className="px-6 py-5 text-emerald-600 font-bold text-center">
                      {person.eventsAttended}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteMaster(person.id, person.name);
                        }}
                        title="Delete from Master DB"
                        className="p-2 rounded-xl text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-colors inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
              <XCircle className="w-6 h-6" />
            </button>
            <h3 className="text-xl font-black text-brand-purple mb-1">Import to Event</h3>
            <p className="text-sm font-medium text-slate-500 mb-6">Select the destination event for {selectedIds.size} players.</p>
            
            <form onSubmit={handleImport} className="space-y-5">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1 block">Target Event</label>
                {events.length === 0 ? (
                  <p className="text-rose-500 text-sm font-medium px-1">No events found. Create one first.</p>
                ) : (
                  <div className="relative">
                    <select
                      required
                      value={selectedEventId}
                      onChange={e => setSelectedEventId(e.target.value)}
                      className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-800 pr-10 focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
                    >
                      {events.map(ev => (
                        <option key={ev.id} value={ev.id}>{ev.name} ({ev.isActive ? "Active" : "Paused"})</option>
                      ))}
                    </select>
                    <ChevronDown className="w-5 h-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                )}
              </div>
              
              <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="w-5 h-5 text-brand-purple rounded border-slate-300 focus:ring-brand-purple"
                />
                <div>
                  <div className="font-bold text-slate-800">Send Welcome Emails</div>
                  <div className="text-xs font-medium text-slate-500 mt-0.5">They will receive their QR code tickets.</div>
                </div>
              </label>

              <button disabled={isImporting || events.length === 0} type="submit" className="w-full mt-2 bg-brand-purple hover:bg-[#2A1244] text-white font-bold py-4 rounded-xl transition-all shadow-md flex justify-center items-center gap-2">
                {isImporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Users className="w-5 h-5" />}
                {isImporting ? "Importing..." : `Import ${selectedIds.size} Players`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function GalleryView() {
  const [items, setItems] = useState<any[]>([]);
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number; message: string; percentage?: number; loaded?: number; fileSize?: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    const isHeic = lower.endsWith('.heic') || lower.endsWith('.heif');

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
          // 3. Fallback: return original HEIC file; server Sharp will convert it seamlessly
          console.warn("Client HEIC conversion failed, server Sharp will handle conversion:", e);
          return file;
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

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this media?")) return;
    try {
      await fetch(`/api/gallery?id=${id}`, {
        method: 'DELETE'
      });
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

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
        <h2 className="text-xl font-black text-slate-800 mb-2 flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-brand-pink" /> Add Media to Gallery
        </h2>
        <p className="text-xs text-slate-500 mb-6 font-medium">
          Upload local images/videos (single or bulk) or paste an Instagram Reel / Post link to embed community content directly.
        </p>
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

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
        <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
          <Camera className="w-5 h-5 text-brand-purple" /> Current Gallery ({items.length})
        </h2>
        
        {loading ? (
          <div className="text-center py-12 text-slate-500">Loading...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-slate-500">No media found in the gallery.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((item, index) => {
              const isInstagram = getInstagramReelId(item.url);
              return (
                <div key={item.id} className="relative group rounded-2xl overflow-hidden border border-slate-200 aspect-square bg-slate-100 shadow-sm">
                  {/* Media Type Badge */}
                  <div className="absolute top-2 left-2 z-10 pointer-events-none">
                    {item.type === 'video' && !isInstagram && (
                      <span className="bg-black/70 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20 shadow-sm flex items-center gap-1">
                        ▶ Video
                      </span>
                    )}
                  </div>

                  {isInstagram ? (
                    <div className="w-full h-full relative overflow-hidden bg-slate-950 p-3 text-white flex flex-col justify-between">
                      <img
                        src={`/api/gallery/ig-thumb?id=${isInstagram}`}
                        alt="Instagram Reel"
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40" />
                      <div className="relative z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold w-max border border-white/10">
                        <InstagramIcon className="w-3 h-3 text-pink-400" />
                        <span>Instagram Reel</span>
                      </div>
                      <div className="relative z-10 text-center py-2">
                        <InstagramIcon className="w-8 h-8 mx-auto text-white drop-shadow-sm opacity-90" />
                      </div>
                      <p className="relative z-10 text-[11px] font-bold line-clamp-2 text-white/90 drop-shadow-sm">
                        {item.alt || item.url}
                      </p>
                    </div>
                  ) : item.type === 'video' ? (
                    <video 
                      src={item.url} 
                      className="w-full h-full object-cover" 
                      muted 
                      loop 
                      playsInline 
                    />
                  ) : (
                    <img 
                      src={item.url} 
                      alt={item.alt || 'Gallery photo'} 
                      className="w-full h-full object-cover" 
                      loading="lazy"
                    />
                  )}
                  
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button 
                      onClick={() => handleMove(index, 'left')}
                      disabled={index === 0}
                      className="bg-white text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors shadow-lg disabled:opacity-30"
                      title="Move Left"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="bg-white text-rose-500 p-2 rounded-xl hover:bg-rose-50 transition-colors shadow-lg"
                      title="Delete Media"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => handleMove(index, 'right')}
                      disabled={index === items.length - 1}
                      className="bg-white text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors shadow-lg disabled:opacity-30"
                      title="Move Right"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function FeedbackView() {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFeedback, setSelectedFeedback] = useState<any | null>(null);
  const [filterEventId, setFilterEventId] = useState<string>("ALL");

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
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-800 mb-2">
            Player Feedback
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            Insights and suggestions from {feedbacks.length} players.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              loadSettings();
              setShowSettings(true);
            }}
            className="bg-white border border-slate-200 rounded-xl px-4 py-2 font-bold text-slate-700 hover:text-brand-purple hover:border-brand-purple/30 transition-all flex items-center gap-2"
          >
            <Settings className="w-4 h-4" /> Edit Question
          </button>
          {!loading && feedbacks.length > 0 && (
            <select 
              value={filterEventId}
              onChange={(e) => setFilterEventId(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-4 py-2 font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-purple"
            >
              <option value="ALL">All Events</option>
              {events.map(ev => (
                <option key={ev.id} value={ev.id}>{ev.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 text-center text-slate-500 font-bold">Loading feedbacks...</div>
        ) : feedbacks.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 font-bold">No feedback received yet.</div>
        ) : (
          (filterEventId === "ALL" ? feedbacks : feedbacks.filter(f => f.eventId === filterEventId)).map(fb => (
            <div key={fb.id} onClick={() => setSelectedFeedback(fb)} className="bg-white border border-slate-200/80 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-black flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-700" /> {fb.overallRating}/5
                </div>
                <div className="flex gap-2 text-right">
                  <div>
                    <div className="text-sm font-bold text-slate-800">{fb.playerName || "Anonymous"}</div>
                    <div className="text-xs font-medium text-slate-400">
                      {new Date(fb.submittedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteFeedback(e, fb.id)}
                    className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors self-start"
                    title="Delete Feedback"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {fb.eventName && (
                <div className="inline-block bg-brand-purple/5 text-brand-purple text-xs font-bold px-2 py-1 rounded-md mb-3">
                  {fb.eventName}
                </div>
              )}
              
              <h3 className="font-bold text-slate-800 mb-1 truncate">"{fb.dynamicAnswer || fb.threeWords || 'No response'}"</h3>
              <p className="text-slate-600 text-sm line-clamp-3 mb-4">{fb.enjoyedMost || 'No comment provided.'}</p>
              
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500">
                <span>NPS: {fb.nps}/10</span>
                <span className="text-brand-purple group-hover:underline">Read Full Review &rarr;</span>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedFeedback && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setSelectedFeedback(null)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors z-10 bg-white">
              <XCircle className="w-6 h-6" />
            </button>
            <h3 className="text-2xl font-black text-slate-800 mb-2">Detailed Review</h3>
            <div className="text-sm font-medium text-slate-500 mb-6 border-b border-slate-100 pb-4 flex flex-col gap-1">
              <span className="font-bold text-slate-700 text-base">Player: {selectedFeedback.playerName || "Anonymous"}</span>
              <span>Submitted on {new Date(selectedFeedback.submittedAt).toLocaleString()}</span>
              {selectedFeedback.eventName && (
                <span className="text-brand-purple font-bold">Event: {selectedFeedback.eventName}</span>
              )}
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-50 rounded-xl p-4 text-center">
                  <div className="text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Overall</div>
                  <div className="text-2xl font-black text-amber-500">{selectedFeedback.overallRating}/5</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 text-center">
                  <div className="text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Return</div>
                  <div className="text-2xl font-black text-emerald-500">{selectedFeedback.likelyToAttend}/10</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 text-center">
                  <div className="text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">NPS</div>
                  <div className="text-2xl font-black text-brand-purple">{selectedFeedback.nps}/10</div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2 text-sm uppercase tracking-wider">{selectedFeedback.dynamicQuestion || '3 Words to Describe'}</h4>
                <div className="bg-brand-purple/5 text-brand-purple px-4 py-3 rounded-xl font-bold text-lg">
                  "{selectedFeedback.dynamicAnswer || selectedFeedback.threeWords}"
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2 text-sm uppercase tracking-wider">Enjoyed Most</h4>
                <p className="text-slate-600 bg-slate-50 p-4 rounded-xl">{selectedFeedback.enjoyedMost || 'N/A'}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2 text-sm uppercase tracking-wider">Improvements</h4>
                <p className="text-slate-600 bg-slate-50 p-4 rounded-xl">{selectedFeedback.improvements || 'N/A'}</p>
              </div>
              
              <div>
                <h4 className="font-bold text-slate-800 mb-2 text-sm uppercase tracking-wider">Issues Faced</h4>
                <p className="text-slate-600 bg-rose-50 p-4 rounded-xl">{selectedFeedback.issuesFaced || 'N/A'}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-bold text-slate-800 mb-2 text-sm uppercase tracking-wider">Specific Ratings</h4>
                  <ul className="space-y-2 text-sm">
                    {Object.entries(selectedFeedback.ratings).map(([k, v]) => (
                      <li key={k} className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="capitalize text-slate-500">{k.replace(/([A-Z])/g, ' $1').trim()}</span>
                        <span className="font-bold text-slate-800">{v as string || '-'}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-slate-800 mb-1 text-sm uppercase tracking-wider">Logistics</h4>
                    <ul className="text-sm space-y-1 text-slate-600">
                      <li>Matches fair: <strong className="text-slate-800">{selectedFeedback.matchesFair || '-'}</strong></li>
                      <li>Enough play: <strong className="text-slate-800">{selectedFeedback.enoughPlayTime || '-'}</strong></li>
                      <li>Duration: <strong className="text-slate-800">{selectedFeedback.durationAppropriate || '-'}</strong></li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-slate-800 mb-1 text-sm uppercase tracking-wider">Time Slots</h4>
                    <p className="text-sm font-bold text-slate-600">{(selectedFeedback.futureEventsWanted || []).join(', ') || '-'}</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 mb-1 text-sm uppercase tracking-wider">Preferred Areas</h4>
                    <p className="text-sm font-bold text-slate-600">{(selectedFeedback.preferredAreas || []).join(', ') || '-'}</p>
                  </div>
                </div>
              </div>

              {selectedFeedback.finalSuggestions && (
                <div>
                  <h4 className="font-bold text-slate-800 mb-2 text-sm uppercase tracking-wider">Final Suggestions</h4>
                  <p className="text-slate-600 bg-slate-50 p-4 rounded-xl">{selectedFeedback.finalSuggestions}</p>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {showSettings && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10 rounded-t-3xl">
              <div>
                <h2 className="text-xl font-black text-slate-800">Edit Feedback Question</h2>
                <p className="text-sm text-slate-500 font-medium mt-1">Customize the multiple-choice question in the feedback form.</p>
              </div>
              <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="space-y-2">
                <label className="block font-bold text-slate-700">Question Text</label>
                <input
                  type="text"
                  value={settingsText}
                  onChange={e => setSettingsText(e.target.value)}
                  placeholder="e.g. WHICH AREA IN THE CITY WOULD YOU PREFER FOR OUR FUTURE EVENTS?"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-purple"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-bold text-slate-700">Options (comma separated)</label>
                <textarea
                  rows={3}
                  value={settingsOptions}
                  onChange={e => setSettingsOptions(e.target.value)}
                  placeholder="e.g. KAKKANAD/TRIKKAKARA, THAMMANAM, KALOOR"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-purple resize-none"
                />
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50 rounded-b-3xl flex justify-end gap-3">
              <button 
                onClick={() => setShowSettings(false)} 
                className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveSettings}
                disabled={savingSettings}
                className="bg-brand-purple hover:bg-brand-purple/90 text-white px-8 py-2.5 rounded-xl font-bold transition-all shadow-md flex items-center gap-2"
              >
                {savingSettings ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
