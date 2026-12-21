// Fills YOUR OWN practice database with made-up events, players and feedback.
//
//   npm run db:sample            add the sample data (stops if the database already has data)
//   npm run db:sample -- --reset wipe the practice database first, then add the sample data
//
// Safety: it only ever connects to a database on this computer, so it can never touch the
// club's real players. Every person here is invented (example.com emails, 00000 phone numbers).
import Redis from 'ioredis';

const url = process.env.KV_REDIS_URL || process.env.REDIS_URL || '';
const host = url ? new URL(url).hostname : '';
if (!['localhost', '127.0.0.1', '[::1]'].includes(host)) {
  console.error('Stopped: this only runs on a database on this computer, not "' + (host || 'none set') + '".');
  process.exit(1);
}

const kv = new Redis(url, { maxRetriesPerRequest: 2 });
const day = 86400000;
const now = Date.now();
const iso = (t) => new Date(t).toISOString();
const date = (offset) => iso(now + offset * day).slice(0, 10);

// next Saturday / Sunday, and the Saturday before
const toSat = (6 - new Date(now).getDay() + 7) % 7 || 7;

try {
  const used = await kv.exists('twb_events', 'twb_roster', 'twb_feedbacks');
  if (process.argv.includes('--reset')) await kv.flushdb();
  else if (used) {
    console.error('Stopped: the database already has data. Use "npm run db:sample -- --reset" to start over.');
    process.exit(1);
  }

  const events = [
    { id: 'evt_sample_sat', name: 'Saturday Community Session', date: date(toSat), time: '4:00 PM - 7:00 PM', venue: 'Sample Court, Kochi', requiresPayment: false, amount: 0, participantLimit: 8, waitlistThreshold: 0, eventType: 'community', isActive: true, isFeedbackOpen: false, createdAt: iso(now - 3 * day) },
    { id: 'evt_sample_sun', name: 'Sunday Doubles Match-Up', date: date(toSat + 1), time: '7:00 AM - 9:00 AM', venue: 'Sample Court, Kochi', requiresPayment: false, amount: 0, participantLimit: 12, waitlistThreshold: 0, eventType: 'doubles', isActive: true, isFeedbackOpen: false, createdAt: iso(now - 2 * day) },
    { id: 'evt_sample_past', name: 'Last Weekend Session', date: date(toSat - 7), time: '4:00 PM - 7:00 PM', venue: 'Sample Court, Kakkanad', requiresPayment: false, amount: 0, participantLimit: 28, waitlistThreshold: 6, eventType: 'community', isActive: false, isFeedbackOpen: true, createdAt: iso(now - 14 * day) },
  ];

  const names = ['Test Player One', 'Test Player Two', 'Test Player Three', 'Test Player Four', 'Test Player Five', 'Test Player Six', 'Test Player Seven', 'Test Player Eight', 'Test Player Nine', 'Test Player Ten'];
  const levels = ['Beginner', 'Amateur', 'Amateur', 'Advanced', 'Beginner', 'Amateur', 'Professional', 'Beginner', 'Amateur', 'Advanced'];
  const played = ['< 1 year', '1-3 years', '1-3 years', '5-10 years', '< 1 year', '3-5 years', '10+ years', '< 1 year', '1-3 years', '3-5 years'];
  const genders = ['Male', 'Female', 'Male', 'Male', 'Female', 'Female', 'Male', 'Male', 'Prefer not to say', undefined]; // the last one registered before the question existed
  const ages = [22, 27, 31, 38, 19, 24, 46, 17, 29, 33];
  const pastTime = now - (7 - toSat) * day;
  const reg = (eventId, status, checkedIn) => ({ eventId, checkInStatus: checkedIn ? 'Checked In' : 'Pending', timeWhenCheckedIn: checkedIn ? iso(pastTime) : null, registrationStatus: status, paymentStatus: status === 'Waitlisted' ? 'Pending' : 'Paid' });
  const players = names.map((name, i) => {
    const id = 'RHK-' + String(i + 1).padStart(3, '0');
    const email = `player${i + 1}@example.com`;
    const registrations = [];
    if (i < 6) registrations.push(reg('evt_sample_past', 'Confirmed', i < 5));
    if (i < 8) registrations.push(reg('evt_sample_sat', 'Confirmed', false)); // fills all 8 places
    if (i >= 8) registrations.push(reg('evt_sample_sat', 'Waitlisted', false));
    if (i % 3 === 0) registrations.push(reg('evt_sample_sun', 'Confirmed', false));
    return { id, qrId: Buffer.from(`${id}-${email}`).toString('base64').replace(/=/g, ''), name, email, phone: '+9100000000' + String(i + 1).padStart(2, '0'), age: String(ages[i]), gender: genders[i], proficiency: levels[i], duration: played[i], shoes: i % 2 ? 'Yes' : 'No', heardFrom: 'Instagram', firstSeen: iso(now - 20 * day), lastActive: iso(now - day), eventsAttended: i < 5 ? 1 : 0, registrations };
  });

  // made-up history, so the graphs and filters have something to show
  const courts = ['Sample Court, Kakkanad', 'Sample Court, Kadavanthra', 'Sample Court, Maradu'];
  const old = [[17, 4, 3, 1], [15, 5, 4, 0], [12, 5, 5, 0], [10, 5, 4, 2], [7, 8, 6, 0], [6, 8, 7, 1], [5, 7, 5, 0], [4, 10, 9, 0], [3, 9, 8, 1], [2, 9, 6, 2]]; // weeks ago, signed up, came, court
  old.forEach(([weeks, signed, came, court], i) => {
    const id = 'evt_sample_old' + i, off = toSat - 7 * weeks, t = now + off * day;
    events.push({ id, name: i % 3 === 1 ? 'Doubles Night' : 'Weekend Session', date: date(off), time: '4:00 PM - 7:00 PM', venue: courts[court], requiresPayment: false, amount: 0, participantLimit: 12, waitlistThreshold: 0, eventType: i % 3 === 1 ? 'doubles' : 'community', isActive: false, isFeedbackOpen: false, createdAt: iso(t - 5 * day) });
    players.slice(0, signed).forEach((p, k) => p.registrations.push({ eventId: id, checkInStatus: k < came ? 'Checked In' : 'Pending', timeWhenCheckedIn: k < came ? iso(t) : null, registrationStatus: 'Confirmed', paymentStatus: 'Paid' }));
  });
  players.forEach((p, i) => { p.firstSeen = iso(now - [122, 122, 121, 121, 106, 47, 45, 44, 27, 12][i] * day); p.eventsAttended = p.registrations.filter((x) => x.checkInStatus === 'Checked In').length; });

  const words = ['Fair', 'Good', 'Very Good', 'Excellent'];
  const word = (i, k) => words[Math.min(3, 1 + ((i * 3 + k * 5) % 3))];
  const areas = ['KAKKANAD/TRIKKAKARA', 'KAKKANAD/TRIKKAKARA', 'KALOOR / KADAVANTHRA / KATHRIKADAVU', 'KAKKANAD/TRIKKAKARA', 'THAMMANAM', 'TRIPUNITHURA'];
  const days = ['Saturday Evening', 'Sunday Morning', 'Saturday Evening', 'Weekday Evenings'];
  // stars, event, player
  const feedbacks = [[5, 'evt_sample_past', 0], [4, 'evt_sample_past', 1], [5, 'evt_sample_past', 2], [4, 'evt_sample_old9', 3], [3, 'evt_sample_old9', 4], [5, 'evt_sample_old9', 5], [5, 'evt_sample_old8', 6], [4, 'evt_sample_old8', 7], [2, 'evt_sample_old7', 8], [5, 'evt_sample_old7', 0], [4, 'evt_sample_old7', 4], [5, 'evt_sample_old6', 1]].map(([stars, eventId, who], i) => {
    const event = events.find((e) => e.id === eventId);
    return {
      id: 'fb_sample_' + (i + 1), submittedAt: iso(Math.min(now, Date.parse(event.date + 'T15:00:00Z') + (i % 3) * 3600000)), eventId, eventName: event.name, playerName: names[who],
      overallRating: stars, likelyToAttend: Math.min(10, stars * 2), nps: Math.min(10, stars * 2 - (i % 2)), enjoyedMost: 'Sample answer: the doubles games',
      ratings: { organization: word(i, 0), scheduling: word(i, 1), venue: 'Very Good', gameQuality: i % 4 ? 'Excellent' : 'Very Good', communityVibe: 'Excellent', hosts: word(i, 2), refreshments: words[i % 3] },
      matchesFair: 'Yes', enoughPlayTime: 'Yes', durationAppropriate: 'Just Right', improvements: 'Sample answer: more water breaks', issuesFaced: '', futureEventsWanted: ['4-6pm'], preferredDays: [days[i % 4]], preferredAreas: [areas[i % 6]],
      heardFrom: 'Instagram', addToCommunity: 'Yes', finalSuggestions: '', threeWords: '', dynamicQuestion: '', dynamicAnswer: '',
    };
  });

  let total = 0;
  for (let d = 24; d >= 0; d--) {
    const weekend = [0, 6].includes(new Date(now - d * day).getUTCDay());
    const n = 14 + ((d * 7) % 11) + (weekend ? 18 : 0);
    total += n;
    await kv.hset('twb_analytics:daily', new Date(now - d * day + 5.5 * 3600000).toISOString().slice(0, 10), n);
  }
  await kv.set('twb_analytics:total_views', total);
  await kv.zadd('twb_analytics:locations', Math.round(total * 0.58), 'Kochi, KL, India', Math.round(total * 0.17), 'Thrissur, KL, India', Math.round(total * 0.12), 'Bengaluru, KA, India', Math.round(total * 0.06), 'Dubai, United Arab Emirates');

  await kv.set('twb_events', JSON.stringify(events));
  await kv.set('twb_roster', JSON.stringify(players));
  await kv.set('twb_feedbacks', JSON.stringify(feedbacks));
  console.log(`Added ${events.length} events, ${players.length} players and ${feedbacks.length} feedback answers (all made up).`);
} finally {
  kv.disconnect();
}
