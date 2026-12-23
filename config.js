// ─────────────────────────────────────────────────────────────────────────────
// TACOS POS: everything you may want to change is in this file.
// ─────────────────────────────────────────────────────────────────────────────
const CONFIG = {
  // The tacos-pos Firebase project (never the TP / W06 one). These values are not secret.
  // If apiKey is empty the app runs in DEMO mode: nothing leaves this browser.
  firebase: {
    apiKey: "AIzaSyAzvc62VrK6_B7rHUMKuHFL_zw4Cm8hT3E",
    authDomain: "tacos-pos-30fce.firebaseapp.com",
    databaseURL: "https://tacos-pos-30fce-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "tacos-pos-30fce",
    storageBucket: "tacos-pos-30fce.firebasestorage.app",
    messagingSenderId: "748262085759",
    appId: "1:748262085759:web:019b04031c6fb4c2161b4a"
  },
  staffEmail: "staff@tacos-pos.local",     // must match database.rules.json

  shopName: "Flavors Food Court",
  shopLine: "Western Food, Stall 6",
  pickupAddress: ["201D Tampines Street 21", "#01-K3, Singapore 524201"],

  paynowUEN: "53155285C",                  // same company account as W06 and SIA
  paynowName: "WESTERN FOOD 06",           // same label W06 uses; max 25 characters
  whatsapp: "6590628726",                           // customer WhatsApp, e.g. "6591234567". Empty = not shown
  reportWhatsapp: "6590628726",            // where daily reports go (same as W06)
  sheetsURL: "",                           // empty = Google Sheets saving is off

  // Collection. If you change slots, cutoff or tacosPerSlot, change database.rules.json too.
  slots: ["16:00", "17:30"],
  cutoff: "14:00",                         // same-day orders close at this time
  tacosPerSlot: 100,                       // most tacos that can be pre-ordered for one slot
  daysAhead: 7,                            // how far ahead customers can order
  firstDay: "2027-02-06",                  // trial weekend: Sat 6 and Sun 7 Feb
  lastDay:  "2027-03-09",                  // MUIS to confirm the end of Ramadan

  labelWidthMm: 60,                        // sticker size: change to match your label roll
  labelHeightMm: 40
};
const DEMO = !CONFIG.firebase.apiKey;
