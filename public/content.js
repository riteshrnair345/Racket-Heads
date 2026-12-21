/* ============================================================
   RACKETHEADS KOCHI — SITE CONTENT
   Edit the text in this file to update the website.
   Anything marked  EDIT ME  is placeholder text to replace.
   ============================================================ */

window.SITE = {
  // ---------- FEEDBACK ----------
  // After a session, set open: true to show a "Share your feedback" button
  // that goes to the live feedback survey.
  feedback: {
    open: false,
    formUrl: "/feedback/form",
  },

  // ---------- BOOKING ----------
  // When a new session opens, set open: true. The Book Now page then shows a
  // "Register for a session" button that goes to the live registration & payment page.
  booking: {
    open: false,
    registerUrl: "/register",
  },

  links: {
    book: "/book",
    whatsappGroup: "https://chat.whatsapp.com/FboiKzrHqxU2E07rWwstnz",
    instagram: "https://www.instagram.com/racketheadskochi__/",
    email: "racketheadskochi@gmail.com",
    phones: ["+91 90374 98391", "+91 97454 77798"],
    feedback: "/feedback",
    terms: "/terms",
    privacy: "/privacy",
    refunds: "/refunds",
  },

  // ---------- ABOUT US ----------
  about: {
    paragraphs: [
      "Finding a good game shouldn't mean chasing down court slots, texting five group chats, or feeling awkward walking onto a court alone. RacketHeads Kochi started to make weekend badminton effortless—bringing together working professionals, casual players, and regular rallyers for structured games and easygoing company.",
      "Whether you are picking up a racket again after a break or looking for brisk, competitive doubles on a Saturday or Sunday, there is a spot for you in the rotation.",
    ],
    founders: "EDIT ME — founders' names",
    since: "EDIT ME — year",
  },

  // ---------- STATS (only real numbers please) ----------
  stats: [
    { value: 526, suffix: "+", label: "Instagram family" },
    { value: 3, suffix: " hrs", label: "Max court time / session" },
    { value: 6, suffix: "", label: "Phases every session" },
    { value: 100, suffix: "%", label: "Weekend energy" },
  ],

  // ---------- WHAT WE'VE DONE (timeline) ----------
  journey: [
    { title: "Fair Rotations, Real Rallies", text: "Balanced pairings and steady court time so nobody is stuck waiting forever or feeling mismatched." },
    { title: "Zero-Pressure Courts", text: "Friendly, encouraging energy whether you are learning footwork or chasing fast smashes." },
    { title: "Weekend Reset", text: "A reliable break from screens and weekday routines with people who actually look forward to seeing you again." },
    { title: "Easygoing Post-Game Catch-Ups", text: "Unwind after the last rally, trade laughs over a drink, and let the hangout stretch past the final whistle." },
  ],

  // ---------- A SESSION, STEP BY STEP ----------
  session: [
    { title: "Arrival & Check-In (15 mins early)", text: "Drop your bag, lace up your non-marking shoes, and meet the crew before court time begins." },
    { title: "Guided Group Warm-Up", text: "Light footwork, dynamic stretches, and quick knock-ups to loosen up and get your timing right." },
    { title: "Skill-Matched Doubles Rotations & Fun Games", text: "Fast-paced, balanced doubles pairings that rotate smoothly so everyone gets steady court time, mixed with interactive mini-games that spark laughs and help build camaraderie across the group." },
    { title: "Cool-Down & Hangout", text: "Wind down after the final point, grab refreshments, and catch up with fellow players off the court." },
  ],

  inclusions: [
    "2 to 3 hrs court time",
    "Tournament shuttles included",
    "Opponent matchmaking by skill",
    "Access to the WhatsApp community",
    "High-res match photos & highlights",
  ],

  // ---------- GALLERY ----------
  // Put files in the photos/ and videos/ folders, then list them here.
  // type: "photo" or "video".  For videos, "poster" is an optional cover image.
  // While this list is empty, placeholder tiles are shown.
  // ratio = height ÷ width (e.g. 1.78 for an upright phone video, 0.56 for a landscape one).
  // If you leave it out, the page measures the file itself.
  // Gallery layout: "bento" (even grid with a large feature tile) or "masonry" (the original Pinterest-style columns)
  galleryLayout: "bento",

  gallery: [
    // Captions are placeholders — change them to anything you like.
    { type: "photo", src: "/gallery/photos/photo-04.jpg", thumb: "/gallery/thumbs/photo-04.jpg", ratio: 1.0, caption: "Full house" },
    { type: "video", src: "/gallery/videos/reel-02.mp4", poster: "/gallery/posters/reel-02.jpg", ratio: 1.7778, caption: "Rally time" },
    { type: "photo", src: "/gallery/photos/photo-01.jpg", thumb: "/gallery/thumbs/photo-01.jpg", ratio: 0.6665, caption: "Weekend squad" },
    { type: "photo", src: "/gallery/photos/photo-05.jpg", thumb: "/gallery/thumbs/photo-05.jpg", ratio: 0.5625, caption: "The whole crew" },
    { type: "video", src: "/gallery/videos/reel-01.mp4", poster: "/gallery/posters/reel-01.jpg", ratio: 1.7778, caption: "Net play" },
    { type: "photo", src: "/gallery/photos/photo-02.jpg", thumb: "/gallery/thumbs/photo-02.jpg", ratio: 0.6685, caption: "Team RacketHeads" },
    { type: "video", src: "/gallery/videos/reel-04.mp4", poster: "/gallery/posters/reel-04.jpg", ratio: 1.7778, caption: "Point won" },
    { type: "photo", src: "/gallery/photos/photo-03.jpg", thumb: "/gallery/thumbs/photo-03.jpg", ratio: 0.75, caption: "Game face on" },
    { type: "video", src: "/gallery/videos/reel-03.mp4", poster: "/gallery/posters/reel-03.jpg", ratio: 1.7778, caption: "Quick exchange" },
    { type: "photo", src: "/gallery/photos/photo-06.jpg", thumb: "/gallery/thumbs/photo-06.jpg", ratio: 0.75, caption: "Squad on court" },
    { type: "video", src: "/gallery/videos/reel-05.mp4", poster: "/gallery/posters/reel-05.jpg", ratio: 1.7778, caption: "Smash rally" },
    { type: "photo", src: "/gallery/photos/photo-07.jpg", thumb: "/gallery/thumbs/photo-07.jpg", ratio: 0.75, caption: "Badminton action" },
    { type: "video", src: "/gallery/videos/reel-06.mp4", poster: "/gallery/posters/reel-06.jpg", ratio: 1.7778, caption: "Court highlights" },
  ],
};
