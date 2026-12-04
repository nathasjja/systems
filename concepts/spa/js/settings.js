/*
 * SPA SETTINGS: the only file you change to set the app up for a new spa.
 *
 * Every name, price, colour, opening hour and team member below shows up in
 * the app. Change the values, keep the shape, and the app follows.
 * Prices are whole numbers in the currency you pick under `money`.
 */
window.SPA_SETTINGS = {
  /* Who you are */
  business: {
    id: 'tenang',                       // short, no spaces; keeps each spa's saved data apart
    name: 'Tenang',
    tagline: 'Day spa & thermal house',
    address: 'Jl. Bisma 12',
    city: 'Ubud, Bali',
    phone: '+62 361 000 000',
    email: 'hello@tenang.example',
    rating: 4.9,                        // shown next to every session
    reviewCount: 1280,
  },

  /* How it looks */
  look: {
    brand: '#2F4A3A',                   // buttons, highlights and the icon
  },

  /* When you are open (24-hour clock) */
  hours: { open: '09:00', close: '20:00' },

  /* How prices are shown */
  money: {
    currency: 'IDR',                    // any ISO code: IDR, USD, AUD, EUR, SGD…
    locale: 'id-ID',                    // number style: id-ID gives Rp 650.000, en-US gives $65
    pointUnit: 10000,                   // guests earn 1 reward point for each of these spent
  },

  /* Offers (percent off). Set any to 0 to turn it off. */
  offers: {
    firstVisit: 20,
    lastMinute: 20,                     // empty slots in the next few hours
    lastMinuteHours: 12,
    rebook: 10,                         // booking the same session again
  },

  /* Booking rules */
  booking: {
    daysAhead: 21,                      // how far ahead guests can book
    freeCancelHours: 24,
  },

  /* Optional parts of the app. Turn off what a spa doesn't sell. */
  features: {
    rewards: true,                      // points, tiers and referrals
    membership: true,                   // monthly plans
    gifts: true,                        // gift cards
    ownerDashboard: true,               // the owner's "Spa Studio" page
  },

  /* The feelings on the home screen. Each one suggests sessions tagged with it. */
  moods: [
    { id: 'calm',    label: 'Calm',    line: 'Quiet the mind',      icon: 'moon', art: ['#B9C7E8', '#7F8FBF', '#2E3A5C'] },
    { id: 'restore', label: 'Restore', line: 'Refill the tank',     icon: 'leaf', art: ['#CFE3C9', '#7FA98A', '#2F4A3A'] },
    { id: 'glow',    label: 'Glow',    line: 'Skin that feels new', icon: 'sun',  art: ['#FFE1C2', '#F2A884', '#B65F45'] },
    { id: 'release', label: 'Release', line: 'Let the tension go',  icon: 'drop', art: ['#F3C9C9', '#C98A9A', '#5E3346'] },
  ],

  /* Session types. Each team member lists the types they can do. */
  categories: ['Massage', 'Facial', 'Body', 'Thermal', 'Mind'],

  /*
   * The menu. duration is in minutes. moods links a session to the feelings above.
   * popular: shown first. special: never suggested, but still bookable from the list.
   * pairs: add-ons offered after booking. art: three colours for the session's card.
   */
  services: [
    { id: 'signature', name: 'Signature Balinese Flow', category: 'Massage', duration: 90, price: 650000,
      moods: ['calm', 'release'], popular: true,
      short: 'Our house ritual: long, flowing strokes with warm oils and a scalp finish.',
      description: 'A slow, full-body Balinese massage that blends long strokes, gentle stretching and acupressure. Finished with a warm scalp ritual and a cup of ginger tea in the quiet room.',
      benefits: ['Deep nervous-system reset', 'Eases muscle tension', 'Improves sleep quality'],
      pairs: ['aroma', 'scalp'], art: ['#E8D5C0', '#B98B6E', '#4A3328'] },
    { id: 'deep-release', name: 'Deep Tissue Release', category: 'Massage', duration: 60, price: 450000,
      moods: ['release'], popular: true,
      short: 'Focused, firm pressure for stubborn knots and desk-bound shoulders.',
      description: 'Targeted deep work on where you carry stress: neck, shoulders, back and hips. Your therapist adjusts the pressure to you throughout.',
      benefits: ['Releases chronic knots', 'Restores range of motion', 'Ideal for active bodies'],
      pairs: ['balm', 'stones'], art: ['#F0C9B4', '#C7826A', '#5A2E2A'] },
    { id: 'hot-stone', name: 'Hot Stone Grounding', category: 'Massage', duration: 75, price: 550000,
      moods: ['calm', 'restore'],
      short: 'Warm volcanic stones melt tension while you sink into stillness.',
      description: 'Smooth heated stones rest along the back and are used as an extension of the hands, warming muscles deeply for a grounding, sleepy calm.',
      benefits: ['Deep muscle warmth', 'Calms anxiety', 'Improves circulation'],
      pairs: ['aroma', 'balm'], art: ['#D9D2C5', '#8E8577', '#2F2B27'] },
    { id: 'prenatal', name: 'Prenatal Cocoon', category: 'Massage', duration: 60, price: 480000,
      moods: ['calm'], special: true,
      short: 'Side-lying comfort and gentle care for every trimester.',
      description: 'Soft bolsters and gentle techniques ease the lower back, hips and swollen ankles. For expecting mothers after the first trimester.',
      benefits: ['Relieves back and hip strain', 'Reduces swelling', 'Deeply nurturing'],
      pairs: ['scalp'], art: ['#F6DCD6', '#E3A9A0', '#8B5A5A'] },
    { id: 'glow-facial', name: 'Glow Ritual Facial', category: 'Facial', duration: 60, price: 500000,
      moods: ['glow'], popular: true,
      short: 'Enzyme polish, lymphatic massage and a cooling botanical mask.',
      description: 'A facial that cleanses, polishes and drains. Sculpting massage lifts and depuffs, finished with a cooling botanical mask and SPF.',
      benefits: ['Instant radiance', 'Depuffs and sculpts', 'Suited to your skin'],
      pairs: ['led', 'eyes'], art: ['#FFE6CC', '#F4B48C', '#C0694A'] },
    { id: 'hydra-renewal', name: 'Hydra Renewal Facial', category: 'Facial', duration: 75, price: 600000,
      moods: ['glow', 'restore'],
      short: 'Layered hydration with hyaluronic serums and LED light.',
      description: 'Layered hydration, gentle extractions and LED light therapy for plump, calm skin.',
      benefits: ['Intense hydration', 'Calms redness', 'Smooths fine lines'],
      pairs: ['eyes', 'scalp'], art: ['#D6ECF0', '#8CC3CE', '#2F6470'] },
    { id: 'salt-polish', name: 'Sea Salt Polish', category: 'Body', duration: 45, price: 350000,
      moods: ['glow'],
      short: 'Mineral salt scrub and a rich coconut-butter wrap.',
      description: 'Warm oil and mineral sea salt buff away dull skin, followed by a warm shower and a nourishing coconut-butter wrap.',
      benefits: ['Silky-smooth skin', 'Boosts circulation', 'Perfect before an event'],
      pairs: ['aroma'], art: ['#FBE3E0', '#EBAAA4', '#9C5753'] },
    { id: 'boreh-wrap', name: 'Boreh Herbal Wrap', category: 'Body', duration: 60, price: 400000,
      moods: ['restore'],
      short: 'A warming Balinese herb paste, with a scalp massage while you rest.',
      description: 'Boreh, a traditional paste of ginger, clove and rice, warms the body while you rest wrapped up and your therapist massages your scalp and feet.',
      benefits: ['Warms and soothes', 'Softens skin', 'Deep rest'],
      pairs: ['scalp'], art: ['#DCDCC8', '#A3A585', '#4C503A'] },
    { id: 'thermal', name: 'Thermal Circuit', category: 'Thermal', duration: 120, price: 300000,
      moods: ['restore', 'release'], popular: true,
      short: 'Sauna, steam, cold plunge and the lounge, at your own pace.',
      description: 'Two hours in the thermal house: sauna, herbal steam, cold plunge, a warm pool and a quiet lounge. Robe, sandals and tea included.',
      benefits: ['Lifts your mood', 'Muscle recovery', 'A true reset'],
      pairs: ['aroma'], art: ['#CFE0DD', '#7FA7A2', '#22413F'] },
    { id: 'sound-bath', name: 'Sound Bath Journey', category: 'Mind', duration: 45, price: 250000,
      moods: ['calm'],
      short: 'Singing bowls and gongs guide you into deep, restful stillness.',
      description: 'Lie back under blankets while singing bowls, gongs and chimes wash over you and slow everything down.',
      benefits: ['Reduces stress', 'Improves focus', 'Meditative rest'],
      pairs: [], art: ['#D8D3EE', '#9C92C8', '#3D3566'] },
    { id: 'couples', name: 'Couples Sanctuary', category: 'Massage', duration: 90, price: 1200000,
      moods: ['calm', 'restore'], special: true,
      short: 'Side-by-side massage, private thermal time and a drink, for two.',
      description: 'Share a side-by-side Signature Flow in the couples room, then private thermal time and a glass of something cold. The price is for two guests.',
      benefits: ['Shared experience', 'Private room', 'A perfect gift'],
      pairs: ['aroma', 'stones'], art: ['#F2D4C8', '#D08C7A', '#6B3340'] },
  ],

  /* Extras guests can add after booking. duration adds minutes to the visit. */
  addOns: [
    { id: 'aroma',  name: 'Aromatherapy upgrade', price: 50000,  duration: 0,  note: 'A blend of essential oils made for you' },
    { id: 'balm',   name: 'Recovery balm',        price: 80000,  duration: 0,  note: 'Warming balm for sore muscles' },
    { id: 'scalp',  name: 'Scalp and hair ritual', price: 75000, duration: 15, note: 'Warm-oil scalp massage' },
    { id: 'stones', name: 'Hot stone add-on',     price: 80000,  duration: 0,  note: 'Warm stones on key areas' },
    { id: 'led',    name: 'LED light therapy',    price: 120000, duration: 15, note: 'Red light for collagen' },
    { id: 'eyes',   name: 'Eye renewal mask',     price: 60000,  duration: 0,  note: 'Depuffs and brightens' },
  ],

  /* The team. skills are session types; days are 0 = Sunday to 6 = Saturday. */
  therapists: [
    { id: 'ayu',    name: 'Ayu Lestari',  role: 'Lead massage therapist', rating: 4.97, skills: ['Massage', 'Body'],            days: [1, 2, 3, 4, 5],          art: ['#E8C4A8', '#B9785A'] },
    { id: 'komang', name: 'Komang Arta',  role: 'Sports and deep tissue', rating: 4.94, skills: ['Massage'],                    days: [0, 2, 3, 4, 6],          art: ['#BFD3C1', '#5F8C6E'] },
    { id: 'nadia',  name: 'Nadia Putri',  role: 'Skin and facials',       rating: 4.98, skills: ['Facial', 'Body'],            days: [1, 3, 4, 5, 6],          art: ['#F5D0C5', '#C8776A'] },
    { id: 'maya',   name: 'Maya Chen',    role: 'Holistic therapist',     rating: 4.92, skills: ['Massage', 'Facial', 'Mind'], days: [0, 1, 2, 5, 6],          art: ['#D6D0EE', '#8A7FC0'] },
    { id: 'gede',   name: 'Gede Wirawan', role: 'Thermal and sound guide', rating: 4.95, skills: ['Thermal', 'Mind', 'Body'],   days: [0, 1, 2, 3, 4, 5, 6],    art: ['#C7DEDB', '#4F8681'] },
  ],

  /* Monthly plans (features.membership). discount is percent off every other booking. */
  membership: {
    name: 'Circle',
    discount: 15,
    plans: [
      { id: 'circle', name: 'Circle', price: 450000, popular: true,
        perks: ['One 60-minute session every month', '15% off every other booking', 'Book 14 days before everyone else', 'Double reward points'] },
      { id: 'circle-plus', name: 'Circle Plus', price: 750000,
        perks: ['Two 60-minute sessions every month', 'Unlimited Thermal Circuit', '15% off everything else', 'A guest pass every quarter', 'Double reward points'] },
    ],
  },

  /* Rewards (features.rewards). Tiers unlock at lifetime points. */
  rewards: {
    welcomePoints: 150,
    tiers: [
      { id: 'seed',     name: 'Seed',     min: 0,    boost: 1,    perk: 'Points on every visit' },
      { id: 'bloom',    name: 'Bloom',    min: 600,  boost: 1.25, perk: 'A birthday upgrade and 1.25× points' },
      { id: 'radiance', name: 'Radiance', min: 1500, boost: 1.5,  perk: 'A free add-on each month and 1.5× points' },
    ],
    redeem: [                           // points turn into credit for the next booking
      { id: 'r1', pts: 300,  credit: 200000 },
      { id: 'r2', pts: 700,  credit: 500000 },
      { id: 'r3', pts: 1200, credit: 900000 },
    ],
    referral: { credit: 250000, points: 250 },
  },

  /* Gift cards (features.gifts) */
  gifts: { amounts: [250000, 500000, 750000, 1000000, 2000000], start: 500000 },

  /* Reviews shown on the home screen */
  reviews: [
    { name: 'Priya S.',  text: 'The Signature Flow is the best massage I have ever had. Booking took thirty seconds and my next one is already in.', service: 'Signature Balinese Flow' },
    { name: 'Daniel R.', text: 'Grabbed a last-minute opening after a brutal week. The thermal circuit fixed me.', service: 'Thermal Circuit' },
    { name: 'Hannah M.', text: 'Nadia knows skin. The reminders keep me coming back every month.', service: 'Glow Ritual Facial' },
    { name: 'Marcus T.', text: 'Bought the couples session as a gift card. Easiest anniversary win of my life.', service: 'Couples Sanctuary' },
  ],

  /* Used only for the sample numbers on the owner's dashboard */
  sample: { revenuePerHalfHour: 180000 },
};
