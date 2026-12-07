/*
 * ─────────────────────────────────────────────────────────────
 *  NIKAH INVITATION — CONFIGURATION (page: /nikah/)
 *  Separate from the Walima reception page's config.js at the repo root.
 *  On this page the bride's name is shown first.
 * ─────────────────────────────────────────────────────────────
 */
window.WEDDING_CONFIG = {
  couple: {
    groom: "Masoom Zaid",
    bride: "Afreen Khan",
    // Optional. Leave "" to hide.
    groomParents: "",
    brideParents: "",
  },

  // Month: a name ("February") or number (2). Year: four digits (2027).
  date: {
    month: "December",
    year: "2026",
  },

  // Event times are local to this UTC offset (India Standard Time).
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
      time: "20:00",
      durationHours: 2,
    },
  ],

  venue: {
    name: "Black Horse",
    address: "Vijay Chowk, Gorakhpur, Uttar Pradesh, India",
    mapsQuery: "Black Horse, Vijay Chowk, Gorakhpur, Uttar Pradesh, India",
  },

  countdownEvent: "nikah",

  music: {
    src: "../assets/audio/nasheed.mp3",
    volume: 0.55,
    ambientFallback: true,
  },

  heroImage: "assets/nikah-couple.jpg",

  gallery: [
    { src: "assets/nikah-couple.jpg", alt: "The couple beneath a blush rose arch with rose-gold drapes" },
    { src: "assets/nikah-pen.jpg", alt: "Rose-gold pen, rings and pearl prayer beads on maroon velvet" },
    { src: "../assets/photos/photo-mehndi.jpg", alt: "Bridal mehndi with gold bangles" },
    { src: "../assets/photos/photo-rings.jpg", alt: "Gold rings beside pearl prayer beads and roses" },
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

  // Family section. Card names come from `couple`; cards appear in `familyOrder`.
  // The Nikah invitation shows the bride's father and brother, and the groom's father.
  familyOrder: ["bride", "groom"],
  families: {
    bride: {
      title: "The Bride's Family",
      groups: [
        { label: "Daughter of", members: [{ name: "Mr. Salimuddin Ahmad" }] },
        { label: "Brother", members: [{ name: "Mr. Anas Khan" }] },
      ],
    },
    groom: {
      title: "The Groom's Family",
      groups: [
        { label: "Son of", members: [{ name: "Mr. Mohd. Aslam" }] },
      ],
    },
  },
  familyBlessing:
    "With the blessings of our parents and the love of our families, we joyfully invite you to share in the celebration of this blessed occasion.",

  hosts: "",
  hashtag: "",
};
