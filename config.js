/*
 * ─────────────────────────────────────────────────────────────
 *  WEDDING INVITATION — SINGLE CONFIGURATION FILE
 *  Edit the values below. Everything on the site updates from here.
 *  Values in [BRACKETS] are placeholders and must be replaced.
 * ─────────────────────────────────────────────────────────────
 */
window.WEDDING_CONFIG = {
  couple: {
    groom: "[Groom's Name]",
    bride: "[Bride's Name]",
    // Optional. Leave "" to hide. e.g. "Son of Mr. & Mrs. ..."
    groomParents: "",
    brideParents: "",
  },

  // Month: a name ("February") or number (2). Year: four digits (2027).
  date: {
    month: "[MONTH]",
    year: "[YEAR]",
  },

  // All event times are local to this UTC offset (India Standard Time).
  timezoneOffset: "+05:30",

  events: [
    {
      id: "nikah",
      number: "01",
      title: "Nikah",
      subtitle: "The Marriage Ceremony",
      arabic: "نِكَاح",
      day: 19,
      // 24-hour "HH:MM". Leave "" if not yet decided — the time row is then hidden.
      time: "",
      durationHours: 2,
    },
    {
      id: "walima",
      number: "02",
      title: "Barat & Walima",
      subtitle: "Wedding Reception",
      arabic: "وَلِيمَة",
      day: 20,
      time: "20:00",
      durationHours: 3,
    },
  ],

  // Both events take place here.
  venue: {
    name: "Black Horse",
    address: "Vijay Chowk, Gorakhpur, Uttar Pradesh, India",
    mapsQuery: "Black Horse, Vijay Chowk, Gorakhpur, Uttar Pradesh, India",
  },

  // Which event the countdown counts down to (an id from `events`).
  countdownEvent: "nikah",

  music: {
    // Drop your nasheed / instrumental file here (MP3 recommended, ideally < 3 MB).
    src: "assets/audio/nasheed.mp3",
    volume: 0.55,
    // If the file above is missing, play a soft generated ambient tone instead.
    ambientFallback: true,
  },

  heroImage: "assets/photos/photo-couple.jpg",

  gallery: [
    { src: "assets/photos/photo-couple.jpg", alt: "The couple walking through a candlelit floral archway" },
    { src: "assets/photos/photo-mehndi.jpg", alt: "Bridal mehndi with gold bangles on emerald silk" },
    { src: "assets/photos/photo-stage.jpg", alt: "Floral arch stage with glowing lanterns" },
    { src: "assets/photos/photo-rings.jpg", alt: "Gold rings beside pearl prayer beads and roses" },
  ],

  verse: {
    arabic:
      "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً",
    translation:
      "And of His signs is that He created for you from yourselves mates that you may find tranquillity in them; and He placed between you affection and mercy.",
    reference: "Surah Ar-Rum · 30:21",
  },

  dua: {
    arabic: "بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    translation: "May Allah bless you both, shower His blessings upon you, and unite you in goodness.",
  },

  // Optional footer line, e.g. "The families of ... & ...". Leave "" to hide.
  hosts: "",
  // Optional, e.g. "#AhmedWedsAyesha". Leave "" to hide.
  hashtag: "",
};
