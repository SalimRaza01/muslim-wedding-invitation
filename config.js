/*
 * ─────────────────────────────────────────────────────────────
 *  WEDDING INVITATION — SINGLE CONFIGURATION FILE
 *  Edit the values below. Everything on the site updates from here.
 *  Values in [BRACKETS] are placeholders and must be replaced.
 * ─────────────────────────────────────────────────────────────
 */
window.WEDDING_CONFIG = {
  couple: {
    groom: "Masoom Zaid",
    bride: "Afreen",
    // Optional. Leave "" to hide. e.g. "Son of Mr. & Mrs. ..."
    groomParents: "",
    brideParents: "",
  },

  // Month: a name ("February") or number (2). Year: four digits (2027).
  date: {
    month: "December",
    year: "2026",
  },

  // All event times are local to this UTC offset (India Standard Time).
  timezoneOffset: "+05:30",

  events: [
    {
      id: "walima",
      number: "01",
      title: "Walima",
      subtitle: "Wedding Reception",
      arabic: "وَلِيمَة",
      day: 20,
      // 24-hour "HH:MM". Leave "" if not yet decided — the time row is then hidden.
      time: "20:00",
      durationHours: 3,
    },
  ],

  // Walima venue.
  venue: {
    name: "Black Horse",
    address: "Vijay Chowk, Gorakhpur, Uttar Pradesh, India",
    mapsQuery: "Black Horse, Vijay Chowk, Gorakhpur, Uttar Pradesh, India",
  },

  // Which event the countdown counts down to (an id from `events`).
  countdownEvent: "walima",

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

  // Family section. Card names come from `couple`; cards appear in `familyOrder`.
  // Each group is a label plus its members; `note` is an optional relationship detail.
  familyOrder: ["groom", "bride"],
  families: {
    groom: {
      title: "The Groom's Family",
      groups: [
        { label: "Son of", members: [{ name: "Mr. Mohd. Aslam" }] },
        {
          label: "Brothers",
          members: [
            { name: "Mr. Shadab Ahmad", note: "Elder Brother" },
            { name: "Mr. Shahddam Hussain" },
            { name: "Mr. Sarfaraz Ahmad" },
            { name: "Mr. Salim Raza" },
          ],
        },
      ],
    },
    bride: {
      title: "The Bride's Family",
      groups: [
        { label: "Daughter of", members: [{ name: "Mr. Salimuddin Ahmad" }] },
      ],
    },
  },
  familyBlessing:
    "With the blessings of our parents and the love of our families, we joyfully invite you to share in the celebration of this blessed occasion.",

  // Optional footer line, e.g. "The families of ... & ...". Leave "" to hide.
  hosts: "",
  // Optional, e.g. "#AhmedWedsAyesha". Leave "" to hide.
  hashtag: "",
};
