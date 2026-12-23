import Redis from 'ioredis';
import { sessionPhase } from './sessionTime';

const redisUrl = process.env.KV_REDIS_URL || process.env.REDIS_URL || process.env.UPSTASH_REDIS_URL || '';

if (!redisUrl) {
  throw new Error("Redis URL is missing! Database is not connected properly in Vercel Environment Variables.");
}

export const kv = new Redis(redisUrl);

// The data names below (twb_*) are the ones the club's live database already uses. Don't rename them:
// a new name means the app looks in an empty place and the players and events seem to vanish.

export interface Event {
  id: string;
  name: string;
  date: string;
  time?: string;
  venue?: string;
  requiresPayment?: boolean;
  amount?: number;
  participantLimit: number;
  waitlistThreshold?: number;
  eventType?: 'community' | 'doubles'; // Event category
  isActive: boolean; // For Registrations
  isFeedbackOpen?: boolean; // For Feedback
  createdAt: string;
}

export interface PlayerRegistration {
  eventId: string;
  checkInStatus: 'Pending' | 'Checked In';
  timeWhenCheckedIn: string | null;
  registrationStatus?: 'Confirmed' | 'Waitlisted';
  paymentStatus?: 'Paid' | 'Pending' | 'Failed';
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
}

// Define the player interface
export interface Player {
  id: string; // TWB-001
  qrId: string; // The unique ID for the QR code
  name: string;
  email: string;
  phone: string;
  age?: string;
  gender?: string;
  proficiency: string;
  duration: string;
  shoes: string;
  heardFrom: string;
  firstSeen: string; // ISO timestamp
  lastActive: string; // ISO timestamp
  eventsAttended: number;
  
  registrations: PlayerRegistration[];
  
  // Legacy fields (optional)
  checkInStatus?: 'Pending' | 'Checked In';
  timeWhenCheckedIn?: string | null;
  razorpay_payment_id?: string;
  payment_status?: 'Paid' | 'Pending' | 'Free';
}

const ROSTER_KEY = 'twb_roster';
const EVENTS_KEY = 'twb_events';
const FEEDBACK_KEY = 'twb_feedbacks';

export interface Feedback {
  id: string;
  submittedAt: string;
  eventId?: string;
  eventName?: string;
  playerName?: string;
  
  // Section 1
  overallRating: number; // 1-5
  likelyToAttend: number; // 0-10
  nps: number; // 0-10
  
  // Section 2
  enjoyedMost: string;
  ratings: {
    organization: string;
    scheduling: string;
    venue: string;
    gameQuality: string;
    communityVibe: string;
    hosts: string;
    refreshments: string;
  };
  matchesFair: string;
  enoughPlayTime: string;
  durationAppropriate: string;
  
  // Section 3
  improvements: string;
  issuesFaced: string;
  futureEventsWanted: string[];
  preferredDays: string[];
  preferredAreas: string[];
  
  // Section 4
  heardFrom: string;
  addToCommunity: string;
  finalSuggestions: string;
  
  // Bonus
  threeWords?: string; // Legacy
  dynamicQuestion?: string;
  dynamicAnswer?: string;
}

export async function getFeedbacks(): Promise<Feedback[]> {
  const data = await kv.get(FEEDBACK_KEY);
  if (!data) return [];
  try {
    if (typeof data === 'string') {
      return JSON.parse(data) as Feedback[];
    }
    return data as any as Feedback[];
  } catch (e) {
    console.error("Failed to parse Feedbacks JSON from Redis", e);
    return [];
  }
}

export async function saveFeedbacks(feedbacks: Feedback[]): Promise<void> {
  await kv.set(FEEDBACK_KEY, JSON.stringify(feedbacks));
}

export async function getEvents(): Promise<Event[]> {
  const data = await kv.get(EVENTS_KEY);
  if (!data) return [];
  try {
    if (typeof data === 'string') {
      return JSON.parse(data) as Event[];
    } else {
      return data as any as Event[];
    }
  } catch (e) {
    console.error("Failed to parse Events JSON from Redis", e);
    return [];
  }
}

export async function saveEvents(events: Event[]): Promise<void> {
  await kv.set(EVENTS_KEY, JSON.stringify(events));
}

// Read all players
export async function getPlayers(): Promise<Player[]> {
  const data = await kv.get(ROSTER_KEY);
  if (!data) return [];
  try {
    let players: Player[] = [];
    if (typeof data === 'string') {
      players = JSON.parse(data) as Player[];
    } else {
      players = data as any as Player[];
    }
    
    // Auto-migrate legacy players on the fly if they lack registrations array
    let needsSave = false;
    players.forEach(p => {
      if (!p.registrations) {
        p.registrations = [];
        if (p.checkInStatus) {
           p.registrations.push({
             eventId: 'legacy_event',
             checkInStatus: p.checkInStatus,
             timeWhenCheckedIn: p.timeWhenCheckedIn || null
           });
        }
        needsSave = true;
      }
    });
    
    if (needsSave) {
      // Background save to upgrade the schema
      savePlayers(players).catch(console.error);
    }
    
    return players;
  } catch (e) {
    console.error("Failed to parse JSON from Redis", e);
    return [];
  }
}

// Write all players
export async function savePlayers(players: Player[]): Promise<void> {
  await kv.set(ROSTER_KEY, JSON.stringify(players));
}

// Find a player by QR ID
export async function getPlayerByQrId(qrId: string): Promise<Player | undefined> {
  const players = await getPlayers();
  return players.find((p) => p.qrId === qrId);
}

// Find a player by Email
export async function getPlayerByEmail(email: string): Promise<Player | undefined> {
  const players = await getPlayers();
  return players.find((p) => p.email.toLowerCase() === email.toLowerCase());
}

// Add or update a player
export async function upsertPlayer(player: Player): Promise<void> {
  const players = await getPlayers();
  const index = players.findIndex((p) => p.id === player.id);

  if (index !== -1) {
    players[index] = player;
  } else {
    players.push(player);
  }

  await savePlayers(players);
}

// Generate the next Player ID (e.g., TWB-001)
export async function generateNextPlayerId(): Promise<string> {
  const players = await getPlayers();
  let maxId = 0;

  for (const player of players) {
    if (player.id.startsWith('RHK-') || player.id.startsWith('TWB-')) {
      const num = parseInt(player.id.replace(/^(RHK-|TWB-)/, ''), 10);
      if (!isNaN(num) && num > maxId) {
        maxId = num;
      }
    }
  }

  return `TWB-${(maxId + 1).toString().padStart(3, '0')}`;
}

export interface PendingRegistration {
  name: string;
  email: string;
  phone: string;
  age?: string;
  gender?: string;
  proficiency: string;
  duration: string;
  shoes: string;
  heardFrom: string;
}

export async function savePendingRegistration(email: string, data: PendingRegistration): Promise<void> {
  const key = `pending_reg:${email.toLowerCase()}`;
  // Set with an expiration of 2 hours
  await kv.set(key, JSON.stringify(data), 'EX', 7200);
}

export async function getPendingRegistration(email: string): Promise<PendingRegistration | null> {
  const key = `pending_reg:${email.toLowerCase()}`;
  const data = await kv.get(key);
  if (!data) return null;
  try {
    if (typeof data === 'string') {
      return JSON.parse(data) as PendingRegistration;
    } else {
      return data as any as PendingRegistration;
    }
  } catch (e) {
    console.error("Failed to parse pending reg from Redis", e);
    return null;
  }
}

export async function deletePendingRegistration(email: string): Promise<void> {
  const key = `pending_reg:${email.toLowerCase()}`;
  await kv.del(key);
}

export interface OrderRegistrationData {
  name: string;
  email: string;
  phone: string;
  age?: string;
  gender?: string;
  proficiency?: string;
  duration?: string;
  shoes?: string;
  heardFrom?: string;
  eventId: string;
}

export async function saveOrderRegistration(orderId: string, data: OrderRegistrationData): Promise<void> {
  const key = `order_reg:${orderId}`;
  // Keep for 24 hours (86400 seconds)
  await kv.set(key, JSON.stringify(data), 'EX', 86400);
}

export async function getOrderRegistration(orderId: string): Promise<OrderRegistrationData | null> {
  const key = `order_reg:${orderId}`;
  const data = await kv.get(key);
  if (!data) return null;
  try {
    if (typeof data === 'string') {
      return JSON.parse(data) as OrderRegistrationData;
    } else {
      return data as any as OrderRegistrationData;
    }
  } catch (e) {
    console.error("Failed to parse order reg from Redis", e);
    return null;
  }
}

export async function deleteOrderRegistration(orderId: string): Promise<void> {
  const key = `order_reg:${orderId}`;
  await kv.del(key);
}


export interface GalleryItem {
  id: string;
  url: string;
  alt: string;
  type: 'image' | 'video';
  createdAt: string;
}

const GALLERY_KEY = 'twb_gallery';

// What the gallery shows until something is added or removed in the admin: the same photos and videos as the design (content.js)
export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  { id: "start_photo_04", url: "/gallery/photos/photo-04.jpg", alt: "Full house", type: "image", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_reel_02", url: "/gallery/videos/reel-02.mp4", alt: "Rally time", type: "video", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_photo_01", url: "/gallery/photos/photo-01.jpg", alt: "Weekend squad", type: "image", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_photo_05", url: "/gallery/photos/photo-05.jpg", alt: "The whole crew", type: "image", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_reel_01", url: "/gallery/videos/reel-01.mp4", alt: "Net play", type: "video", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_photo_02", url: "/gallery/photos/photo-02.jpg", alt: "Team RacketHeads", type: "image", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_reel_04", url: "/gallery/videos/reel-04.mp4", alt: "Point won", type: "video", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_photo_03", url: "/gallery/photos/photo-03.jpg", alt: "Game face on", type: "image", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_reel_03", url: "/gallery/videos/reel-03.mp4", alt: "Quick exchange", type: "video", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_photo_06", url: "/gallery/photos/photo-06.jpg", alt: "Squad on court", type: "image", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_reel_05", url: "/gallery/videos/reel-05.mp4", alt: "Smash rally", type: "video", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_photo_07", url: "/gallery/photos/photo-07.jpg", alt: "Badminton action", type: "image", createdAt: "2026-07-20T12:00:00.000Z" },
  { id: "start_reel_06", url: "/gallery/videos/reel-06.mp4", alt: "Court highlights", type: "video", createdAt: "2026-07-20T12:00:00.000Z" },
];

export async function getGalleryItems(): Promise<GalleryItem[]> {
  try {
    const data = await kv.get(GALLERY_KEY);
    if (!data) return [...DEFAULT_GALLERY_ITEMS];
    
    let items: GalleryItem[] = [];
    if (typeof data === 'string') {
      items = JSON.parse(data) as GalleryItem[];
    } else {
      items = data as any as GalleryItem[];
    }

    // Filter out invalid or empty items
    const validItems = items.filter(it => it && it.url && typeof it.url === 'string' && it.url.trim().length > 0);
    if (validItems.length === 0) {
      return [...DEFAULT_GALLERY_ITEMS];
    }
    return validItems;
  } catch (e) {
    console.error("Failed to parse Gallery JSON from Redis", e);
    return [...DEFAULT_GALLERY_ITEMS];
  }
}

export async function saveGalleryItems(items: GalleryItem[]): Promise<void> {
  await kv.set(GALLERY_KEY, JSON.stringify(items));
}

// --- Analytics Tracking ---

const VIEWS_KEY = 'twb_analytics:total_views';
const LOCATIONS_KEY = 'twb_analytics:locations';
const DAILY_KEY = 'twb_analytics:daily'; // hash: "2026-12-21" (India time) -> views that day
const DAY_MS = 86400000;
const indiaDay = (time: number) => new Date(time + 5.5 * 3600000).toISOString().slice(0, 10);

export async function incrementPageView(location?: string): Promise<void> {
  await kv.incr(VIEWS_KEY);
  await kv.hincrby(DAILY_KEY, indiaDay(Date.now()), 1);
  if (location && location !== 'Unknown') {
    // Increment the score for this location in the sorted set
    await kv.zincrby(LOCATIONS_KEY, 1, location);
  }
}

export interface AnalyticsData {
  totalViews: number;
  topLocations: { location: string; count: number }[];
  pendingDrafts: number;
  draftNames?: string[];
  /** Last 30 days, oldest first. Days before `dailySince` were not counted. */
  daily: { date: string; views: number }[];
  dailySince: string | null;
  /** Last 8 finished sessions, oldest first */
  sessions: { id: string; name: string; date: string; signedUp: number; cameIn: number }[];
  /** Last 8 weeks (Monday to Sunday), oldest first */
  newPlayers: { weekStart: string; count: number }[];
  playerCount: number;
  averageRating: number | null;
  feedbackCount: number;
}

export async function getAnalyticsData(): Promise<AnalyticsData> {
  const viewsStr = await kv.get(VIEWS_KEY);
  const totalViews = viewsStr ? parseInt(String(viewsStr), 10) : 0;

  // Get top 10 locations (highest score first)
  const locationsData = await kv.zrevrange(LOCATIONS_KEY, 0, 9, 'WITHSCORES');
  
  const topLocations: { location: string; count: number }[] = [];
  
  // kv.zrevrange with WITHSCORES returns [member, score, member, score...]
  for (let i = 0; i < locationsData.length; i += 2) {
    topLocations.push({
      location: String(locationsData[i]),
      count: parseInt(String(locationsData[i + 1]), 10)
    });
  }

  // Get count of active draft/pending registrations
  const pendingKeys = await kv.keys('pending_reg:*');
  const pendingDrafts = pendingKeys.length;
  
  const draftNames: string[] = [];
  if (pendingKeys.length > 0) {
    const draftValues = await Promise.all(pendingKeys.map(key => kv.get(key)));
    for (const val of draftValues) {
      if (val) {
        try {
          const parsed = typeof val === 'string' ? JSON.parse(val) : val;
          if (parsed && parsed.name) {
            draftNames.push(parsed.name);
          }
        } catch (e) {}
      }
    }
  }

  // --- graphs ---
  const now = Date.now();
  const [counted, players, events, feedbacks] = await Promise.all([kv.hgetall(DAILY_KEY), getPlayers(), getEvents(), getFeedbacks()]);
  const daily = Array.from({ length: 30 }, (_, i) => {
    const date = indiaDay(now - (29 - i) * DAY_MS);
    return { date, views: Number(counted[date] || 0) };
  });
  const dailySince = Object.keys(counted).sort()[0] ?? null;

  const sessions = events
    .filter((e) => ['ended', 'gone'].includes(sessionPhase(e.date, e.time)))
    .map((e) => {
      const regs = players.flatMap((p) => (p.registrations || []).filter((r) => r.eventId === e.id && r.registrationStatus !== 'Waitlisted'));
      return { id: e.id, name: e.name, date: e.date, signedUp: regs.length, cameIn: regs.filter((r) => r.checkInStatus === 'Checked In').length };
    })
    .filter((e) => e.signedUp > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-8);

  const today = Date.parse(indiaDay(now)); // midnight, as a plain calendar day
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY_MS;
  const newPlayers = Array.from({ length: 8 }, (_, i) => {
    const start = new Date(monday - (7 - i) * 7 * DAY_MS).toISOString().slice(0, 10);
    const end = new Date(monday - (6 - i) * 7 * DAY_MS).toISOString().slice(0, 10);
    const count = players.filter((p) => {
      const joined = Date.parse(p.firstSeen);
      if (isNaN(joined)) return false;
      const day = indiaDay(joined);
      return day >= start && day < end;
    }).length;
    return { weekStart: start, count };
  });

  const rated = feedbacks.filter((f) => f.overallRating > 0);
  const averageRating = rated.length ? rated.reduce((n, f) => n + f.overallRating, 0) / rated.length : null;

  return { totalViews, topLocations, pendingDrafts, draftNames, daily, dailySince, sessions, newPlayers, playerCount: players.length, averageRating, feedbackCount: rated.length };
}

export interface FeedbackSettings {
  customQuestionText: string;
  customQuestionOptions: string[];
}

const FEEDBACK_SETTINGS_KEY = 'twb_feedback_settings';

export async function getFeedbackSettings(): Promise<FeedbackSettings> {
  const data = await kv.get(FEEDBACK_SETTINGS_KEY);
  if (!data) return {
    customQuestionText: 'WHICH AREA IN THE CITY WOULD YOU PREFER FOR OUR FUTURE EVENTS?',
    customQuestionOptions: ['KAKKANAD/TRIKKAKARA', 'THAMMANAM', 'KALOOR / KADAVANTHRA / KATHRIKADAVU', 'TRIPUNITHURA']
  };
  try {
    if (typeof data === 'string') {
      return JSON.parse(data) as FeedbackSettings;
    }
    return data as any as FeedbackSettings;
  } catch (e) {
    console.error("Failed to parse FeedbackSettings JSON from Redis", e);
    return {
      customQuestionText: 'WHICH AREA IN THE CITY WOULD YOU PREFER FOR OUR FUTURE EVENTS?',
      customQuestionOptions: ['KAKKANAD/TRIKKAKARA', 'THAMMANAM', 'KALOOR / KADAVANTHRA / KATHRIKADAVU', 'TRIPUNITHURA']
    };
  }
}

export async function saveFeedbackSettings(settings: FeedbackSettings): Promise<void> {
  await kv.set(FEEDBACK_SETTINGS_KEY, JSON.stringify(settings));
}
