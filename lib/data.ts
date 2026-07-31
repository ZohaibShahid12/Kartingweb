import { Experience, LeaderboardEntry, RacingEvent } from "./types";

export const brand = {
  name: "SPARKRIVE KARTING",
  short: "SPARKRIVE",
  tagline: "Drive the moment. Own the lap.",
  email: "race@sparkrivekarting.com",
  phone: "+1 (555) 014-RACE",
};

export const imageBank = {
  hero: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=2200&q=90",
  adult: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85",
  junior: "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=85",
  group: "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=85",
  corporate: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=85",
  night: "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1200&q=85",
  track: "https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=1600&q=85",
  gallery1: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85",
  gallery2: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85",
  gallery3: "https://images.unsplash.com/photo-1494905998402-395d579af36f?auto=format&fit=crop&w=1200&q=85",
  gallery4: "https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=1200&q=85",
  gallery5: "https://images.unsplash.com/photo-1486496572940-2bb2341af4fa?auto=format&fit=crop&w=1200&q=85",
  portrait1: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
  portrait2: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
  portrait3: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
};

export const experiences: Experience[] = [
  { id:"adult-sprint", name:"Adult Sprint Race", category:"Adults", price:39, duration:"20 minutes", minAge:"14+ years", racers:"1–8 racers", description:"A precision-built sprint session for drivers who want pace, clean overtakes and a proper finish line.", features:["Safety briefing","Race suit & helmet","Live lap timing","Digital result card"], image:imageBank.adult, popular:true },
  { id:"junior-race", name:"Junior Race Academy", category:"Kids", price:25, duration:"15 minutes", minAge:"7–13 years", racers:"1–10 racers", description:"A confidence-building introduction with junior-safe speed settings, coaching and a medal moment.", features:["Junior kart","Track coach","Helmet included","Certificate"], image:imageBank.junior },
  { id:"grand-prix", name:"Grand Prix Experience", category:"Groups", price:59, duration:"45 minutes", minAge:"14+ years", racers:"6–18 racers", description:"Practice, qualifying and a full final—built for groups that want a serious grid atmosphere.", features:["Practice + qualifying","Grid start","Live leaderboard","Medals for top 3"], image:imageBank.group, popular:true },
  { id:"corporate-cup", name:"Corporate Cup", category:"Corporate", price:79, duration:"90 minutes", minAge:"14+ years", racers:"10–40 racers", description:"A polished team event with a race host, scoring, team standings and space to celebrate.", features:["Private race format","Event host","Team scoreboard","Meeting lounge"], image:imageBank.corporate },
  { id:"birthday-grid", name:"Birthday Grid Party", category:"Parties", price:32, duration:"75 minutes", minAge:"8+ years", racers:"6–16 racers", description:"A zero-stress party format with sessions, party table, podium moment and a dedicated host.", features:["Two sessions","Party table","Digital invites","Podium moment"], image:imageBank.gallery3 },
  { id:"night-rush", name:"Neon Night Rush", category:"Adults", price:45, duration:"25 minutes", minAge:"16+ years", racers:"1–12 racers", description:"Turn down the lights and chase records through an evening circuit built for late-session energy.", features:["Neon race lighting","Performance kart","Live DJ set","Night leaderboard"], image:imageBank.night },
  { id:"grid-membership", name:"Grid Membership", category:"Membership", price:99, duration:"Monthly", minAge:"14+ years", racers:"1 member", description:"A monthly pass for drivers who want priority booking, points, member pricing and a personal race history.", features:["2 sessions monthly","Priority slots","10% member credit","Points & rankings"], image:imageBank.track },
];

export const timeSlots = [
  { time:"12:00", label:"12:00 PM", baseRemaining:12, capacity:18, note:"Open grid" },
  { time:"15:00", label:"3:00 PM", baseRemaining:7, capacity:18, note:"Filling fast" },
  { time:"18:00", label:"6:00 PM", baseRemaining:3, capacity:18, note:"Only a few karts left" },
  { time:"19:30", label:"7:30 PM", baseRemaining:0, capacity:18, note:"Private group booking", private:true },
  { time:"20:30", label:"8:30 PM", baseRemaining:9, capacity:18, note:"Night race grid" },
] as const;

export const racingEvents: RacingEvent[] = [
  { id:"league-07", title:"Sparkrive Racing League — Round 07", category:"Racing League", date:"2026-07-16", displayDate:"16 JUL", time:"7:30 PM", raceType:"Championship Sprint", fee:69, slots:14, capacity:24, image:imageBank.group, description:"Score seasonal points through qualifying and a feature race with live standings.", prize:"Trophy + 150 league points" },
  { id:"weekend-gp", title:"Weekend Grand Prix", category:"This Week", date:"2026-07-11", displayDate:"11 JUL", time:"6:00 PM", raceType:"Open Grid Grand Prix", fee:59, slots:8, capacity:20, image:imageBank.adult, description:"A high-energy grid with practice, qualifying and a full-distance final under the lights.", prize:"Podium medals + free race voucher" },
  { id:"family-paddock", title:"Family Paddock Day", category:"Family Events", date:"2026-07-19", displayDate:"19 JUL", time:"1:00 PM", raceType:"Junior & Family Relay", fee:36, slots:20, capacity:32, image:imageBank.junior, description:"A relaxed racing afternoon for families, including junior heats and pit-lane activities.", prize:"Family podium packs" },
  { id:"corporate-championship", title:"Corporate Championship", category:"Corporate Events", date:"2026-07-28", displayDate:"28 JUL", time:"4:30 PM", raceType:"Team Endurance", fee:95, slots:32, capacity:40, image:imageBank.corporate, description:"Build your company grid with timed driver changes, team branding and awards.", prize:"Corporate Cup trophy" },
  { id:"night-attack", title:"Midnight Time Attack", category:"Night Racing", date:"2026-08-02", displayDate:"02 AUG", time:"9:15 PM", raceType:"Fastest Lap Challenge", fee:44, slots:6, capacity:18, image:imageBank.night, description:"One target: set the fastest clean lap and take your place on the neon board.", prize:"Fastest lap trophy" },
];

export const addOns = [
  { id:"camera", name:"Helmet camera footage", price:15, description:"Your race, saved as a shareable highlight reel." },
  { id:"extra", name:"Extra race session", price:22, description:"Add another high-speed run to your day." },
  { id:"food", name:"Food & drinks package", price:18, description:"Pit-lane platters and soft drinks per racer." },
  { id:"private", name:"Private track hire", price:180, description:"Reserve the circuit exclusively for your group." },
];

export const initialLeaderboard: LeaderboardEntry[] = [
  { position:1, driver:"Ali Khan", kart:"07", lap:"00:48.21", gap:"—", laps:18, trend:"same" },
  { position:2, driver:"Maya Carter", kart:"12", lap:"00:49.03", gap:"+0.82", laps:18, trend:"up" },
  { position:3, driver:"Usman Shah", kart:"04", lap:"00:49.60", gap:"+1.39", laps:17, trend:"down" },
  { position:4, driver:"Noah Bennett", kart:"18", lap:"00:50.08", gap:"+1.87", laps:17, trend:"same" },
  { position:5, driver:"Elena Rossi", kart:"02", lap:"00:50.41", gap:"+2.20", laps:16, trend:"up" },
];

export const faqs: [string, string][] = [
  ["What should I wear for karting?", "Wear comfortable clothes and closed-toe shoes. We provide helmets, race suits and essential safety equipment."],
  ["Do I need racing experience?", "No. Every booking begins with a clear briefing, and our race crew stays trackside throughout your session."],
  ["How do real-time slots work?", "This demo counts bookings stored in the current browser. In production it connects to a shared database so every visitor sees the same inventory instantly."],
  ["Can I change a booking?", "Contact the Sparkrive team at least 24 hours before your session to move your booking, subject to availability."],
];
