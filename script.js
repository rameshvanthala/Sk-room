const { useState, useEffect, useMemo } = React;
const html = htm.bind(React.createElement);

const ROOMS = [
  {
    id: "ac-standard",
    roomNumber: "101",
    name: "Standard AC Room",
    category: "ac",
    categoryLabel: "AC Room",
    pricePerNight: 1499,
    maxGuests: 2,
    bedType: "Queen Bed",
    sizeSqFt: 220,
    image: "images/ac-room.jpg",
    photos: ["images/ac-room.jpg", "images/ac-deluxe.jpg", "images/ac-window-corner.jpg", "images/ac-bath.jpg"],
    photoViews: [
      { src: "images/ac-room.jpg", label: "Front View" },
      { src: "images/ac-deluxe.jpg", label: "Bed View" },
      { src: "images/ac-window-corner.jpg", label: "Window View" },
      { src: "images/ac-bath.jpg", label: "Attached Bath" }
    ],
    description:
      "Cool, peaceful room with inverter split AC, crisp cotton linens, work desk, and attached hot-water bath.",
    amenities: ["Split AC", "Free Wi-Fi", "Smart TV", "Hot Water", "Power Backup"],
    specialFeatures: [
      "Whisper-Quiet Inverter Split AC",
      "Dedicated Laptop Work Desk",
      "24-Hr Hot Water Rain Shower"
    ]
  },
  {
    id: "nonac-budget",
    roomNumber: "104",
    name: "Budget Non-AC Single Room",
    category: "non-ac",
    categoryLabel: "Non-AC Room",
    pricePerNight: 799,
    maxGuests: 1,
    bedType: "Single Bed",
    sizeSqFt: 165,
    image: "images/non-ac-single.jpg",
    photos: ["images/non-ac-single.jpg", "images/non-ac-room.jpg", "images/non-ac-study.jpg", "images/ac-bath.jpg"],
    photoViews: [
      { src: "images/non-ac-single.jpg", label: "Front View" },
      { src: "images/non-ac-room.jpg", label: "Bed View" },
      { src: "images/non-ac-study.jpg", label: "Window & Study" },
      { src: "images/ac-bath.jpg", label: "Attached Bath" }
    ],
    description:
      "Clean, economical room with high-speed ceiling fan, cross-ventilation window, study table, and attached bath.",
    amenities: ["Ceiling Fan", "Free Wi-Fi", "Hot Water", "Study Desk", "Power Backup"],
    specialFeatures: [
      "Cross-Ventilation Fresh Breeze",
      "Solo Study Desk & Reading Lamp",
      "Express Budget Check-In"
    ]
  },
  {
    id: "nonac-standard",
    roomNumber: "106",
    name: "Standard Non-AC Double Room",
    category: "non-ac",
    categoryLabel: "Non-AC Room",
    pricePerNight: 1099,
    maxGuests: 2,
    bedType: "Double Bed",
    sizeSqFt: 210,
    image: "images/non-ac-room.jpg",
    photos: ["images/non-ac-room.jpg", "images/non-ac-single.jpg", "images/non-ac-colorful.jpg", "images/ac-bath.jpg"],
    photoViews: [
      { src: "images/non-ac-room.jpg", label: "Front View" },
      { src: "images/non-ac-single.jpg", label: "Bed View" },
      { src: "images/non-ac-colorful.jpg", label: "Window View" },
      { src: "images/ac-bath.jpg", label: "Attached Bath" }
    ],
    description:
      "Bright, airy double room with mosquito-mesh windows, fresh linens, wardrobe, and 24-hour inverter backup.",
    amenities: ["Ceiling Fan", "Airy Window", "Free Wi-Fi", "LED TV", "Hot Water"],
    specialFeatures: [
      "Mosquito-Mesh Airy Windows",
      "24-Hr Inverter Fan Backup",
      "Full-Length Wardrobe & Mirror"
    ]
  },
  {
    id: "nonac-comfort",
    roomNumber: "108",
    name: "Colorful Non-AC Comfort Room",
    category: "non-ac",
    categoryLabel: "Non-AC Room",
    pricePerNight: 1299,
    maxGuests: 2,
    bedType: "Double Bed",
    sizeSqFt: 230,
    image: "images/non-ac-bright-view.jpg",
    photos: ["images/non-ac-bright-view.jpg", "images/non-ac-room.jpg", "images/non-ac-study.jpg", "images/ac-bath.jpg"],
    photoViews: [
      { src: "images/non-ac-bright-view.jpg", label: "Front View" },
      { src: "images/non-ac-room.jpg", label: "Bed View" },
      { src: "images/non-ac-study.jpg", label: "Window & Desk" },
      { src: "images/ac-bath.jpg", label: "Attached Bath" }
    ],
    description:
      "Warm, vibrant room with double bed, ceiling fan, wardrobe, dressing mirror, and attached bathroom.",
    amenities: ["Ceiling Fan", "Wardrobe", "Free Wi-Fi", "Hot Water", "Power Backup"],
    specialFeatures: [
      "Vibrant Cheerful Accent Wall",
      "Vanity Dressing Mirror Corner",
      "High-Speed Ceiling Air Flow"
    ]
  },
  {
    id: "ac-deluxe",
    roomNumber: "202",
    name: "Deluxe AC Double Room",
    category: "ac",
    categoryLabel: "AC Room",
    pricePerNight: 2199,
    maxGuests: 3,
    bedType: "King Bed + Sofa",
    sizeSqFt: 290,
    image: "images/ac-deluxe.jpg",
    photos: ["images/ac-deluxe.jpg", "images/ac-room.jpg", "images/ac-window-corner.jpg", "images/ac-bath.jpg"],
    photoViews: [
      { src: "images/ac-deluxe.jpg", label: "Front View" },
      { src: "images/ac-room.jpg", label: "Bed View" },
      { src: "images/ac-window-corner.jpg", label: "Balcony View" },
      { src: "images/ac-bath.jpg", label: "Attached Bath" }
    ],
    description:
      "Spacious air-conditioned stay with balcony glass doors, warm pendant lights, wardrobe, and morning tea service.",
    amenities: ["Inverter AC", "Free Wi-Fi", "Electric Kettle", "Mini Fridge", "Room Service"],
    specialFeatures: [
      "Private Glass Balcony Door",
      "Complimentary Morning Tea Kettle",
      "Mini Fridge & Lounge Sofa"
    ]
  },
  {
    id: "ac-twin",
    roomNumber: "204",
    name: "Superior AC Lounge Room",
    category: "ac",
    categoryLabel: "AC Room",
    pricePerNight: 2499,
    maxGuests: 3,
    bedType: "King Bed + Lounge Chair",
    sizeSqFt: 320,
    image: "images/ac-modern-view.jpg",
    photos: ["images/ac-modern-view.jpg", "images/ac-superior.jpg", "images/ac-lounge-view.jpg", "images/ac-bath.jpg"],
    photoViews: [
      { src: "images/ac-modern-view.jpg", label: "Front View" },
      { src: "images/ac-superior.jpg", label: "Bed View" },
      { src: "images/ac-lounge-view.jpg", label: "Lounge & Window" },
      { src: "images/ac-bath.jpg", label: "Attached Bath" }
    ],
    description:
      "Bright city-view air-conditioned room with velvet armchair, smart TV, and 24-hour room service.",
    amenities: ["Inverter AC", "City View", "Free Wi-Fi", "Smart TV", "Mini Fridge"],
    specialFeatures: [
      "Panoramic Paderu Hill View",
      "Velvet Accent Lounge Chair",
      "OTT Smart TV & Mini Fridge"
    ]
  },
  {
    id: "nonac-family",
    roomNumber: "205",
    name: "Family Non-AC Twin Room",
    category: "non-ac",
    categoryLabel: "Non-AC Room",
    pricePerNight: 1499,
    maxGuests: 4,
    bedType: "Two Double Beds",
    sizeSqFt: 310,
    image: "images/non-ac-study.jpg",
    photos: ["images/non-ac-study.jpg", "images/non-ac-colorful.jpg", "images/non-ac-room.jpg", "images/ac-bath.jpg"],
    photoViews: [
      { src: "images/non-ac-study.jpg", label: "Front View" },
      { src: "images/non-ac-colorful.jpg", label: "Twin Beds" },
      { src: "images/non-ac-room.jpg", label: "Window View" },
      { src: "images/ac-bath.jpg", label: "Attached Bath" }
    ],
    description:
      "Generous floor space with cozy wooden furniture, ceiling fan, study nook, and cross-ventilation.",
    amenities: ["Ceiling Fan", "Study Nook", "Free Wi-Fi", "Attached Bath", "Daily Housekeeping"],
    specialFeatures: [
      "Two Spacious Double Beds (4 Guests)",
      "Dedicated Family Study & Dining Nook",
      "Twin Cross-Ventilation Windows"
    ]
  },
  {
    id: "ac-suite",
    roomNumber: "301",
    name: "Executive AC Family Suite",
    category: "ac",
    categoryLabel: "AC Room",
    pricePerNight: 2999,
    maxGuests: 4,
    bedType: "King Bed + Twin Bed",
    sizeSqFt: 380,
    image: "images/ac-suite.jpg",
    photos: ["images/ac-suite.jpg", "images/ac-lounge-view.jpg", "images/ac-superior.jpg", "images/ac-bath.jpg"],
    photoViews: [
      { src: "images/ac-suite.jpg", label: "Suite Front" },
      { src: "images/ac-lounge-view.jpg", label: "Lounge & Sofa" },
      { src: "images/ac-superior.jpg", label: "City Window" },
      { src: "images/ac-bath.jpg", label: "Attached Bath" }
    ],
    description:
      "Premium top-floor suite designed for families or long business trips with lounge seating and quiet comfort.",
    amenities: ["Dual-Zone AC", "Free Wi-Fi", "Smart TV", "Mini Fridge", "Complimentary Breakfast"],
    specialFeatures: [
      "Dual-Zone Silent Climate Control",
      "Complimentary Morning Breakfast",
      "Top-Floor Soundproof Lounge Suite"
    ]
  }
];

function getRoomViews(room) {
  if (!room) return [];
  if (Array.isArray(room.photoViews) && room.photoViews.length > 0) {
    return room.photoViews;
  }
  const fallbackLabels = ["Front View", "Bed View", "Window View", "Attached Bath"];
  return (room.photos || [room.image]).map((src, idx) => ({
    src,
    label: fallbackLabels[idx] || `View ${idx + 1}`
  }));
}

const GALLERY_PHOTOS = [
  {
    roomId: "ac-standard",
    title: "Standard AC Room",
    subtitle: "Inverter Split AC • Queen Bed • ₹1,499/night",
    category: "ac",
    categoryLabel: "AC Room",
    image: "images/ac-room.jpg"
  },
  {
    roomId: "ac-deluxe",
    title: "Deluxe AC Double Room",
    subtitle: "Teal Bedding • Balcony Door • ₹2,199/night",
    category: "ac",
    categoryLabel: "AC Room",
    image: "images/ac-deluxe.jpg"
  },
  {
    roomId: "ac-twin",
    title: "Superior AC Lounge Room",
    subtitle: "City View • Smart TV • ₹2,499/night",
    category: "ac",
    categoryLabel: "AC Room",
    image: "images/ac-superior.jpg"
  },
  {
    roomId: "ac-suite",
    title: "Executive AC Family Suite",
    subtitle: "Lounge Seating • King Bed • ₹2,999/night",
    category: "ac",
    categoryLabel: "AC Room",
    image: "images/ac-suite.jpg"
  },
  {
    roomId: "nonac-budget",
    title: "Budget Non-AC Single Room",
    subtitle: "Sky-Blue Bedding • Ceiling Fan • ₹799/night",
    category: "non-ac",
    categoryLabel: "Non-AC Room",
    image: "images/non-ac-single.jpg"
  },
  {
    roomId: "nonac-standard",
    title: "Standard Non-AC Double Room",
    subtitle: "Breezy Windows • Ceiling Fan • ₹1,099/night",
    category: "non-ac",
    categoryLabel: "Non-AC Room",
    image: "images/non-ac-room.jpg"
  },
  {
    roomId: "nonac-comfort",
    title: "Colorful Non-AC Comfort Room",
    subtitle: "Bright Decor • Double Bed • ₹1,299/night",
    category: "non-ac",
    categoryLabel: "Non-AC Room",
    image: "images/non-ac-bright-view.jpg"
  },
  {
    roomId: "ac-twin",
    title: "Modern AC Lounge Suite",
    subtitle: "Sheer Curtains • Globe Lamp • ₹2,499/night",
    category: "ac",
    categoryLabel: "AC Room",
    image: "images/ac-modern-view.jpg"
  },
  {
    roomId: "nonac-family",
    title: "Family Non-AC Study & Twin",
    subtitle: "Wooden Desk • Free Wi-Fi • ₹1,499/night",
    category: "non-ac",
    categoryLabel: "Non-AC Room",
    image: "images/non-ac-study.jpg"
  }
];

const STORAGE_KEY = "sk_rooms_bookings_v1";
const USERS_STORAGE_KEY = "sk_rooms_users_v1";
const CURRENT_USER_KEY = "sk_rooms_current_user_v1";
const NOTIFICATIONS_STORAGE_KEY = "sk_rooms_notifications_v1";
const REVIEWS_STORAGE_KEY = "sk_rooms_reviews_v1";
const GST_RATE = 0.12;

const DEFAULT_REVIEWS = [
  {
    id: "REV-101",
    guestName: "Ramesh K.",
    roomId: "ac-deluxe",
    roomName: "Deluxe AC Double Room (Room 202)",
    category: "ac",
    rating: 5,
    comment: "Very clean AC room right near Paderu bus stand. Hot water and Wi-Fi worked smoothly before our early Vanajangi sunrise trip!",
    createdAt: "2026-11-20T09:15:00.000Z"
  },
  {
    id: "REV-102",
    guestName: "Priya & Karthik",
    roomId: "ac-suite",
    roomName: "Executive AC Family Suite (Room 301)",
    category: "ac",
    rating: 5,
    comment: "Quiet suite with comfortable king bed, instant UPI QR payment & printable receipt. Great hospitality from the owner.",
    createdAt: "2026-11-22T14:30:00.000Z"
  },
  {
    id: "REV-103",
    guestName: "Sai Teja",
    roomId: "nonac-budget",
    roomName: "Budget Non-AC Single Room (Room 104)",
    category: "non-ac",
    rating: 5,
    comment: "Best budget room in ASR District at ₹799! Fresh ventilation, clean attached bath, and zero noise.",
    createdAt: "2026-11-24T11:10:00.000Z"
  },
  {
    id: "REV-104",
    guestName: "Lakshmi Narayana",
    roomId: "nonac-family",
    roomName: "Family Non-AC Twin Room (Room 205)",
    category: "non-ac",
    rating: 4,
    comment: "Spacious twin double beds for 4 people. Paid cash at check-in and got SMS confirmation immediately.",
    createdAt: "2026-11-26T18:45:00.000Z"
  }
];

function loadReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return DEFAULT_REVIEWS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_REVIEWS;
  } catch {
    return DEFAULT_REVIEWS;
  }
}
const OWNER_WHATSAPP_NUMBER = "916281324877";
const OWNER_EMAIL = "thangulasiva84@gmail.com";
const MERCHANT_UPI_ID = "6281324877@upi";
const MERCHANT_NAME = "SK Rooms Paderu";
const API_BASE_STORAGE_KEY = "sk_rooms_api_base_v1";
const STATIC_DEV_PORTS = new Set(["5500", "5501", "5173", "8080", "4173"]);

const PAYMENT_OPTIONS = [
  { value: "UPI Payment", icon: "📱", title: "UPI Payment", sub: "GPay / PhonePe / Paytm" },
  { value: "QR Code Payment", icon: "📷", title: "QR Code Payment", sub: "Scan & Pay Instant" },
  { value: "Cash Payment", icon: "💵", title: "Cash Payment", sub: "Pay at Hotel Desk" },
  { value: "Debit / Credit Card", icon: "💳", title: "Card Payment", sub: "Visa / Mastercard / RuPay" }
];

function buildUpiUri(amount, note = "SK Rooms Booking") {
  const safeAmount = Math.max(1, Number(amount) || 0).toFixed(2);
  return `upi://pay?pa=${encodeURIComponent(MERCHANT_UPI_ID)}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${safeAmount}&cu=INR&tn=${encodeURIComponent(note)}`;
}

function createQrDataUrl(text) {
  try {
    if (typeof window.qrcode !== "function") return null;
    const qr = window.qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createDataURL(6, 2);
  } catch {
    return null;
  }
}

function buildReceiptText(booking) {
  const receiptNo = booking.receiptNo || `RCPT-${String(booking.bookingId || "").replace(/^SKR-/, "")}`;
  const status = booking.paymentStatus || "Paid";
  return [
    "SK ROOMS — PAYMENT RECEIPT",
    `Receipt No: ${receiptNo}`,
    `Booking ID: ${booking.bookingId}`,
    `Guest: ${booking.guestName} (${booking.guestPhone})`,
    `Room: ${booking.roomName} (${booking.categoryLabel})`,
    `Stay: ${booking.checkIn} to ${booking.checkOut} (${booking.nights} ${booking.nights === 1 ? "night" : "nights"})`,
    `Payment Method: ${booking.paymentMode}`,
    `Payment Status: ${status}`,
    booking.paymentRef ? `Reference: ${booking.paymentRef}` : null,
    `Total Amount (incl. 12% GST): ${formatINR(booking.total)}`,
    "Location: Main Bazaar Road, Paderu, ASR District"
  ]
    .filter(Boolean)
    .join("\n");
}

const NOTIFICATION_LABELS = {
  booking_confirmation: "Booking Confirmation",
  booking_cancellation: "Booking Cancellation",
  checkin_reminder: "Check-in Reminder",
  payment_confirmation: "Payment Confirmation"
};

function normalizeApiBase(rawUrl) {
  const trimmed = String(rawUrl || "").trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
}

function getDefaultApiBase() {
  const { protocol, port, hostname } = window.location;
  const isHttp = protocol === "http:" || protocol === "https:";
  if (!isHttp) return "http://localhost:3000";
  if (hostname.endsWith("github.io") || STATIC_DEV_PORTS.has(port)) {
    return "http://localhost:3000";
  }
  return "";
}

function getApiBase() {
  try {
    const params = new URLSearchParams(window.location.search);
    const paramApi = params.get("api");
    if (paramApi) {
      const normalized = normalizeApiBase(paramApi);
      if (normalized) {
        localStorage.setItem(API_BASE_STORAGE_KEY, normalized);
        return normalized;
      }
    }
    const saved = localStorage.getItem(API_BASE_STORAGE_KEY);
    if (saved) return normalizeApiBase(saved);
  } catch {
    // Ignore storage/URL access errors
  }
  if (typeof window.SK_API_BASE === "string" && window.SK_API_BASE.trim()) {
    return normalizeApiBase(window.SK_API_BASE);
  }
  return getDefaultApiBase();
}

function saveCustomApiBase(rawUrl) {
  const normalized = normalizeApiBase(rawUrl);
  try {
    if (normalized) {
      localStorage.setItem(API_BASE_STORAGE_KEY, normalized);
    } else {
      localStorage.removeItem(API_BASE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return getApiBase();
}

async function apiRequest(endpoint, options = {}) {
  const baseUrl = getApiBase();
  const response = await fetch(`${baseUrl}${endpoint}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadCurrentUser() {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function buildBookingMessage(booking) {
  return [
    "Hello SK Rooms,",
    "New Room Booking Request:",
    `Booking ID: ${booking.bookingId}`,
    `Room: ${booking.roomName} (${booking.categoryLabel})`,
    `Guest Name: ${booking.guestName}`,
    `Phone: ${booking.guestPhone}`,
    `Email: ${booking.guestEmail}`,
    `Guests: ${booking.guests}`,
    `Check-in: ${booking.checkIn}`,
    `Check-out: ${booking.checkOut} (${booking.nights} ${booking.nights === 1 ? "night" : "nights"})`,
    `Total Payable (incl. GST): ₹${Number(booking.total).toLocaleString("en-IN")}`,
    booking.requests ? `Special Requests: ${booking.requests}` : null
  ]
    .filter(Boolean)
    .join("\n");
}

function getWhatsAppUrl(message) {
  return `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function getEmailUrl(subject, body, toEmail = OWNER_EMAIL) {
  const recipient = (toEmail && String(toEmail).trim()) || OWNER_EMAIL;
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function getSmsUrl(phone, body) {
  const digits = String(phone || "").replace(/\D/g, "");
  const formatted = digits.length === 10 ? `+91${digits}` : digits ? `+${digits}` : `+${OWNER_WHATSAPP_NUMBER}`;
  return `sms:${formatted}?body=${encodeURIComponent(body)}`;
}

function loadNotifications() {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function buildNotificationContent(type, booking) {
  const totalText = formatINR(booking.total || 0);
  if (type === "booking_cancellation") {
    return {
      subject: `Booking Cancelled (${booking.bookingId}) - SK Rooms`,
      message: `Hi ${booking.guestName}, your SK Rooms booking ${booking.bookingId} (${booking.roomName}, ${booking.checkIn} to ${booking.checkOut}) has been cancelled. For support call +91 6281324877.`
    };
  }
  if (type === "checkin_reminder") {
    return {
      subject: `Check-in Reminder (${booking.bookingId}) - SK Rooms Paderu`,
      message: `Reminder: Your check-in at SK Rooms Paderu for ${booking.roomName} (Booking ${booking.bookingId}) is on ${booking.checkIn} (12:00 PM). Need help? Call +91 6281324877.`
    };
  }
  if (type === "payment_confirmation") {
    return {
      subject: `Payment Confirmed (${booking.bookingId}) - SK Rooms`,
      message: `Payment Received! Thank you ${booking.guestName}. We confirmed ${totalText} via ${booking.paymentMode} for Booking ${booking.bookingId} (${booking.roomName}).`
    };
  }
  return {
    subject: `Booking Confirmed (${booking.bookingId}) - SK Rooms`,
    message: `Booking Confirmed at SK Rooms! ID: ${booking.bookingId}, Room: ${booking.roomName}, Dates: ${booking.checkIn} to ${booking.checkOut} (${booking.nights} night(s)), Total: ${totalText}. Address: Main Bazaar Road, Paderu.`
  };
}

async function sendBackgroundEmail(payload) {
  try {
    await fetch(`https://formsubmit.co/ajax/${OWNER_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    });
  } catch {
    // Ignore network/CORS errors when running offline or from local file://
  }
}

const ASR_LANDMARKS = [
  {
    id: "sk-rooms",
    name: "SK Rooms — Paderu (ASR District HQ)",
    distance: "0 km • Stay Location",
    note: "Main Bazaar Road, Near Central Bus Stand, Paderu",
    mapQuery: "Paderu, Alluri Sitharama Raju District, Andhra Pradesh"
  },
  {
    id: "vanajangi",
    name: "Vanajangi Hills Sunrise Point",
    distance: "12 km • ~30 mins",
    note: "Famous cloud-view & sunrise hill station near Paderu",
    mapQuery: "Vanajangi Hills, Paderu, Andhra Pradesh"
  },
  {
    id: "lambasinghi",
    name: "Lambasinghi",
    distance: "38 km • ~1 hr",
    note: "Misty coffee hills known as Kashmir of Andhra Pradesh",
    mapQuery: "Lambasinghi, Alluri Sitharama Raju District, Andhra Pradesh"
  },
  {
    id: "araku",
    name: "Araku Valley",
    distance: "42 km • ~1 hr 10 mins",
    note: "Coffee Museum, Padmapuram Gardens & Tribal Museum",
    mapQuery: "Araku Valley, Alluri Sitharama Raju District, Andhra Pradesh"
  },
  {
    id: "chaparai",
    name: "Chaparai Waterfalls",
    distance: "52 km • ~1 hr 25 mins",
    note: "Scenic natural forest water cascade along Araku road",
    mapQuery: "Chaparai Water Cascade, Araku, Andhra Pradesh"
  },
  {
    id: "borra-caves",
    name: "Borra Caves",
    distance: "58 km • ~1 hr 40 mins",
    note: "Iconic million-year-old limestone caves in ASR District",
    mapQuery: "Borra Caves, Alluri Sitharama Raju District, Andhra Pradesh"
  }
];

function loadBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function formatINR(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function calculateNights(checkInStr, checkOutStr) {
  if (!checkInStr || !checkOutStr) return 0;
  const start = new Date(`${checkInStr}T00:00:00`);
  const end = new Date(`${checkOutStr}T00:00:00`);
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

function Header({
  bookingCount,
  currentUser,
  onSelectRoomPage,
  onOpenBookings,
  onOpenDashboard,
  onOpenAdmin,
  onOpenAuth,
  onLogout
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return html`
    <header className="header">
      <div className="container nav">
        <a
          href="#home"
          className="brand"
          onClick=${() => {
            closeMenu();
            onSelectRoomPage && onSelectRoomPage("all");
          }}
        >
          <span>SK Rooms</span>
        </a>

        <ul className=${`nav-links ${menuOpen ? "open" : ""}`}>
          <li>
            <a
              href="#home"
              onClick=${() => {
                closeMenu();
                onSelectRoomPage && onSelectRoomPage("all");
              }}
            >
              Home
            </a>
          </li>
          <li>
            <a
              href="#rooms"
              onClick=${() => {
                closeMenu();
                onSelectRoomPage && onSelectRoomPage("ac");
              }}
            >
              AC Rooms
            </a>
          </li>
          <li>
            <a
              href="#rooms"
              onClick=${() => {
                closeMenu();
                onSelectRoomPage && onSelectRoomPage("non-ac");
              }}
            >
              Non-AC Rooms
            </a>
          </li>
          <li><a href="#reviews" onClick=${closeMenu}>Reviews</a></li>
          <li><a href="#location" onClick=${closeMenu}>Location</a></li>
          <li><a href="#contact" onClick=${closeMenu}>Contact</a></li>
        </ul>

        <div className="nav-actions">
          <button type="button" className="btn btn-outline desktop-only-action" onClick=${onOpenAdmin}>
            🛡️ Admin
          </button>
          <button type="button" className="btn btn-outline desktop-only-action" onClick=${onOpenBookings}>
            My Bookings <span className="badge-count">${bookingCount}</span>
          </button>
          ${currentUser
            ? html`
                <div className="user-pill desktop-only-action">
                  <span>👤 ${currentUser.name.split(" ")[0]}</span>
                  <button type="button" className="logout-mini-btn" onClick=${onLogout} title="Logout">
                    Logout
                  </button>
                </div>
              `
            : html`
                <button type="button" className="btn btn-primary desktop-only-action" onClick=${onOpenAuth}>
                  Login / Register
                </button>
              `}
          <a href="#rooms" className="btn btn-accent desktop-only-action">Book Now</a>
          <button
            type="button"
            className="dash-dots-btn"
            aria-label="Open SK Rooms Dashboard"
            title="SK Rooms Dashboard"
            onClick=${onOpenDashboard}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <circle cx="5" cy="6" r="1.5" fill="currentColor" stroke="none" />
              <line x1="10" y1="6" x2="20" y2="6" />
              <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
              <line x1="10" y1="12" x2="20" y2="12" />
              <circle cx="5" cy="18" r="1.5" fill="currentColor" stroke="none" />
              <line x1="10" y1="18" x2="20" y2="18" />
            </svg>
          </button>
          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle navigation"
            onClick=${() => setMenuOpen((prev) => !prev)}
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  `;
}

const HERO_SLIDES = [
  { image: "images/hero-couple-stay.jpg", label: "Peaceful Couple Stay" },
  { image: "images/ac-modern-view.jpg", label: "Modern AC Lounge Suite" },
  { image: "images/ac-suite.jpg", label: "Executive AC Suite" },
  { image: "images/ac-room.jpg", label: "Standard AC Room" },
  { image: "images/ac-deluxe.jpg", label: "Deluxe AC Double Room" },
  { image: "images/ac-superior.jpg", label: "Superior AC Lounge Room" },
  { image: "images/non-ac-bright-view.jpg", label: "Colorful Non-AC Room" },
  { image: "images/non-ac-room.jpg", label: "Standard Non-AC Room" },
  { image: "images/non-ac-single.jpg", label: "Budget Non-AC Single Room" }
];

const DASHBOARD_SPECIAL_FEATURES = [
  { icon: "❄️", label: "Inverter AC & Fresh Non-AC", href: "#rooms" },
  { icon: "⚡", label: "24/7 Power & Hot Water", href: "#facilities" },
  { icon: "📶", label: "High-Speed Free Wi-Fi", href: "#facilities" },
  { icon: "🌄", label: "Paderu & ASR Tour Gate", href: "#location" },
  { icon: "🔒", label: "CCTV & Free Parking", href: "#facilities" },
  { icon: "💬", label: "Instant WhatsApp Desk", href: "#contact" }
];

function Hero({ onQuickFilter, onQuickSearch, onOpenDetails }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [quickCategory, setQuickCategory] = useState("all");
  const [quickGuests, setQuickGuests] = useState(1);
  const [quickBudget, setQuickBudget] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  const goPrev = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleQuickSearchSubmit = (e) => {
    e.preventDefault();
    if (onQuickSearch) {
      onQuickSearch({
        category: quickCategory,
        guests: quickGuests,
        budget: quickBudget
      });
    }
  };

  return html`
    <section className="hero" id="home">
      <div className="hero-slider" aria-hidden="true">
        <div
          className="hero-slider-track"
          style=${{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          ${HERO_SLIDES.map(
            (slide, idx) => html`
              <div key=${`hero-slide-${idx}`} className="hero-slide">
                <img src=${slide.image} alt=${slide.label} />
              </div>
            `
          )}
        </div>
      </div>

      <div className="hero-slider-controls" aria-label="Hero background slide controls">
        <button type="button" className="hero-slide-arrow" aria-label="Previous slide" onClick=${goPrev}>
          ‹
        </button>
        <span className="hero-slide-label">${HERO_SLIDES[activeSlide].label}</span>
        <div className="hero-slide-dots">
          ${HERO_SLIDES.map(
            (slide, idx) => html`
              <button
                key=${`dot-${idx}`}
                type="button"
                className=${`hero-slide-dot ${activeSlide === idx ? "active" : ""}`}
                aria-label=${`Show ${slide.label}`}
                onClick=${() => setActiveSlide(idx)}
              />
            `
          )}
        </div>
        <button type="button" className="hero-slide-arrow" aria-label="Next slide" onClick=${goNext}>
          ›
        </button>
      </div>

      <div className="container hero-grid">
        <div className="hero-main">
          <span className="hero-pill">✨ 24/7 Check-In • ASR District • Best Tariff</span>
          <h1>Stay Comfortable at SK Rooms — AC & Non-AC Rooms</h1>
          <p className="hero-lead">
            Choose between cool inverter AC rooms and breezy, budget-friendly Non-AC rooms.
            Enjoy spotless interiors, high-speed Wi-Fi, 24-hour power backup, and warm hospitality.
          </p>

          <div className="card-actions" style=${{ flexWrap: "wrap" }}>
            <a href="#rooms" className="btn btn-emerald" onClick=${() => onQuickFilter("ac")}>
              Explore AC Rooms
            </a>
            <a href="#rooms" className="btn btn-red" onClick=${() => onQuickFilter("non-ac")}>
              Explore Non-AC Rooms
            </a>
            <a href="#gallery" className="btn btn-outline">View Room Photos</a>
          </div>

          <form className="hero-quick-book" onSubmit=${handleQuickSearchSubmit} aria-label="Quick room availability finder">
            <div className="hero-quick-field">
              <label htmlFor="heroQuickType">Room Type</label>
              <select
                id="heroQuickType"
                value=${quickCategory}
                onChange=${(e) => setQuickCategory(e.target.value)}
              >
                <option value="all">All Rooms (AC & Non-AC)</option>
                <option value="ac">AC Rooms</option>
                <option value="non-ac">Non-AC Rooms</option>
              </select>
            </div>
            <div className="hero-quick-field">
              <label htmlFor="heroQuickGuests">Guests</label>
              <select
                id="heroQuickGuests"
                value=${quickGuests}
                onChange=${(e) => setQuickGuests(Number(e.target.value))}
              >
                <option value="1">1+ Guest</option>
                <option value="2">2+ Guests</option>
                <option value="3">3+ Guests</option>
                <option value="4">4 Guests</option>
              </select>
            </div>
            <div className="hero-quick-field">
              <label htmlFor="heroQuickBudget">Max Tariff</label>
              <select
                id="heroQuickBudget"
                value=${quickBudget}
                onChange=${(e) => setQuickBudget(Number(e.target.value))}
              >
                <option value="0">Any Price</option>
                <option value="1500">Under ₹1,500</option>
                <option value="2200">Under ₹2,200</option>
                <option value="3000">Under ₹3,000</option>
              </select>
            </div>
            <button type="submit" className="btn btn-accent hero-quick-submit">
              Search Rooms →
            </button>
          </form>

          <div className="hero-photo-strip" aria-label="Featured room photos in 3D view">
            ${[
              { id: "ac-standard", img: "images/ac-room.jpg", alt: "Standard AC Room", label: "AC • ₹1,499" },
              { id: "nonac-standard", img: "images/non-ac-room.jpg", alt: "Standard Non-AC Room", label: "Non-AC • ₹1,099" },
              { id: "ac-suite", img: "images/ac-suite.jpg", alt: "Executive AC Suite", label: "AC Suite • ₹2,999" }
            ].map((item) => html`
              <div
                key=${item.id}
                className="hero-thumb hero-thumb-3d"
                onClick=${() => onOpenDetails(item.id)}
                onMouseMove=${(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const rx = -((e.clientY - rect.top) / rect.height - 0.5) * 20;
                  const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 24;
                  e.currentTarget.style.setProperty("--rx", `${rx.toFixed(1)}deg`);
                  e.currentTarget.style.setProperty("--ry", `${ry.toFixed(1)}deg`);
                }}
                onMouseLeave=${(e) => {
                  e.currentTarget.style.removeProperty("--rx");
                  e.currentTarget.style.removeProperty("--ry");
                }}
              >
                <img src=${item.img} alt=${item.alt} />
                <div className="hero-thumb-3d-shine" aria-hidden="true"></div>
                <span>${item.label}</span>
              </div>
            `)}
          </div>

          <div className="hero-stats">
            <div className="stat">
              <strong>8 Categories</strong>
              <span>4 AC & 4 Non-AC rooms</span>
            </div>
            <div className="stat">
              <strong>From ₹799</strong>
              <span>Per night tariff</span>
            </div>
            <div className="stat">
              <strong>Instant Desk</strong>
              <span>Easy online booking</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function DashboardDrawer({
  isOpen,
  rooms,
  bookings,
  notifications,
  backendOnline,
  apiBase,
  lanUrls,
  onSaveApiBase,
  onCheckReminders,
  onOpenAdmin,
  onClose,
  onOpenBooking,
  onOpenBookings
}) {
  const [apiInput, setApiInput] = useState(apiBase || "");
  const [testingApi, setTestingApi] = useState(false);

  useEffect(() => {
    setApiInput(apiBase || (window.location.origin !== "null" ? window.location.origin : "http://localhost:3000"));
  }, [apiBase, isOpen]);

  const bookedIds = useMemo(() => new Set(bookings.map((b) => b.roomId)), [bookings]);
  if (!isOpen) return null;

  const acCount = rooms.filter((r) => r.category === "ac").length;
  const nonAcCount = rooms.filter((r) => r.category === "non-ac").length;
  const availableCount = rooms.filter((r) => !bookedIds.has(r.id)).length;

  const handleApiSubmit = async (e) => {
    e.preventDefault();
    if (!onSaveApiBase || testingApi) return;
    setTestingApi(true);
    await onSaveApiBase(apiInput);
    setTestingApi(false);
  };

  return html`
    <div
      className="dashboard-backdrop open"
      aria-hidden="false"
      onClick=${(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="dashboard-drawer" role="dialog" aria-modal="true" aria-label="SK Rooms Dashboard">
        <div className="dash-header">
          <div>
            <span className="dash-eyebrow">Live Property Overview</span>
            <h2>SK Rooms Dashboard</h2>
          </div>
          <div style=${{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="dash-live-pill">
              ${backendOnline ? "● Backend Connected" : "● 24/7 Local Ready"}
            </span>
            <button type="button" className="close-btn" aria-label="Close Dashboard" onClick=${onClose}>
              ✕
            </button>
          </div>
        </div>

        <div className="dash-kpi-grid">
          <div className="dash-kpi">
            <span>Total Rooms</span>
            <strong>${rooms.length}</strong>
            <small>${acCount} AC • ${nonAcCount} Non-AC</small>
          </div>
          <div className="dash-kpi kpi-green">
            <span>Available Now</span>
            <strong>${availableCount}</strong>
            <small>Ready for check-in</small>
          </div>
          <button
            type="button"
            className="dash-kpi dash-kpi-btn"
            onClick=${() => {
              onClose();
              onOpenBookings();
            }}
          >
            <span>Active Bookings</span>
            <strong>${bookings.length}</strong>
            <small>Click to manage →</small>
          </button>
          <button
            type="button"
            className="dash-kpi kpi-gold dash-kpi-btn"
            onClick=${() => {
              onClose();
              onOpenAdmin && onOpenAdmin();
            }}
          >
            <span>🛡️ Admin Panel</span>
            <strong>Manage</strong>
            <small>Revenue, cash & reviews →</small>
          </button>
        </div>

        <div className="dash-board-head">
          <span>✨ Special Features</span>
          <a href="#facilities" onClick=${onClose}>All Facilities →</a>
        </div>

        <div className="dash-features-grid">
          ${DASHBOARD_SPECIAL_FEATURES.map(
            (feat) => html`
              <a
                key=${feat.label}
                href=${feat.href}
                className="dash-feature-card"
                onClick=${onClose}
              >
                <span className="dash-feature-icon">${feat.icon}</span>
                <strong>${feat.label}</strong>
              </a>
            `
          )}
        </div>

        <div className="dash-board-head">
          <span>🔌 Backend API URL</span>
          <span>${backendOnline ? "SQLite Active" : "Offline"}</span>
        </div>

        <form className="dash-api-box" onSubmit=${handleApiSubmit}>
          <input
            type="url"
            className="dash-api-input"
            placeholder="http://192.168.1.10:3000 or https://your-api-url"
            value=${apiInput}
            onChange=${(e) => setApiInput(e.target.value)}
            aria-label="Backend API URL"
          />
          <div className="dash-api-actions">
            <button type="submit" className="btn btn-primary dash-book-btn" disabled=${testingApi}>
              ${testingApi ? "Testing..." : "Save & Connect"}
            </button>
            <button
              type="button"
              className="btn btn-outline dash-book-btn"
              onClick=${async () => {
                if (!onSaveApiBase || testingApi) return;
                setTestingApi(true);
                await onSaveApiBase("");
                setTestingApi(false);
              }}
            >
              Reset
            </button>
          </div>
          ${Array.isArray(lanUrls) && lanUrls.length > 0
            ? html`
                <div className="dash-api-urls">
                  <small>Wi-Fi / Android Phone URL:</small>
                  ${lanUrls.map(
                    (u) => html`
                      <button
                        key=${u}
                        type="button"
                        className="dash-api-chip"
                        onClick=${() => setApiInput(u)}
                      >
                        ${u}
                      </button>
                    `
                  )}
                </div>
              `
            : html`
                <p className="dash-api-note">
                  Use your PC Wi-Fi IP (e.g. <code>http://192.168.x.x:3000</code>) or hosted backend URL.
                </p>
              `}
        </form>

        <div className="dash-board-head">
          <span>🔔 Email & SMS Notifications</span>
          <button
            type="button"
            className="btn btn-outline dash-book-btn"
            onClick=${onCheckReminders}
          >
            ⏰ Check Reminders
          </button>
        </div>

        ${Array.isArray(notifications) && notifications.length > 0
          ? html`
              <div className="notif-list">
                ${notifications.slice(0, 6).map(
                  (notif) => html`
                    <div key=${notif.id} className="notif-card">
                      <div className="notif-card-head">
                        <span className=${`notif-type-badge type-${notif.type}`}>
                          ${NOTIFICATION_LABELS[notif.type] || notif.type}
                        </span>
                        <span className="dash-status open">${notif.status || "Sent"}</span>
                      </div>
                      <span className="notif-card-title">${notif.subject}</span>
                      <p className="notif-card-msg">${notif.message}</p>
                      <div className="notif-mini-actions">
                        <a
                          href=${getSmsUrl(notif.recipientPhone, notif.message)}
                          className="notif-mini-link"
                        >
                          📱 SMS ${notif.recipientPhone || "Guest"}
                        </a>
                        <a
                          href=${getEmailUrl(notif.subject, notif.message, notif.recipientEmail || OWNER_EMAIL)}
                          className="notif-mini-link"
                        >
                          ✉️ Email
                        </a>
                      </div>
                    </div>
                  `
                )}
              </div>
            `
          : html`
              <p className="dash-api-note" style=${{ marginBottom: "14px" }}>
                Booking confirmations, cancellations, check-in reminders & payment alerts appear here.
              </p>
            `}

        <div className="dash-board-head">
          <span>All Rooms Live Status</span>
          <a href="#rooms" onClick=${onClose}>Jump to Rooms →</a>
        </div>

        <div className="dash-room-list">
          ${rooms.map((room) => {
            const isBooked = bookedIds.has(room.id);
            return html`
              <div key=${`dash-${room.id}`} className="dash-room-row">
                <div className="dash-room-info">
                  <strong>Room ${room.roomNumber} • ${room.name}</strong>
                  <span>${room.categoryLabel} • ${formatINR(room.pricePerNight)}/night</span>
                </div>
                <div className="dash-room-actions">
                  <span className=${`dash-status ${isBooked ? "booked" : "open"}`}>
                    ${isBooked ? "Booked" : "Available"}
                  </span>
                  <button
                    type="button"
                    className="btn btn-accent dash-book-btn"
                    onClick=${() => {
                      onClose();
                      onOpenBooking(room.id);
                    }}
                  >
                    Book
                  </button>
                </div>
              </div>
            `;
          })}
        </div>
      </aside>
    </div>
  `;
}

function RoomCard({ room, isBooked, onOpenDetails, onOpenBooking }) {
  const [activeViewIdx, setActiveViewIdx] = useState(0);
  const badgeClass = room.category === "ac" ? "ac" : "non-ac";
  const cardClass = room.category === "ac" ? "ac-card" : "nonac-card";
  const bookBtnClass = room.category === "ac" ? "btn-primary" : "btn-emerald";
  const views = useMemo(() => getRoomViews(room), [room]);
  const currentView = views[activeViewIdx] || views[0];

  const cycleView = (e, step) => {
    e.stopPropagation();
    setActiveViewIdx((prev) => (prev + step + views.length) % views.length);
  };

  return html`
    <article className=${`room-card ${cardClass}`}>
      <div className="room-media" onClick=${() => onOpenDetails(room.id)}>
        <img src=${currentView.src} alt=${`${room.name} - ${currentView.label}`} loading="lazy" />
        <div className="room-badges">
          <span className=${`type-badge ${badgeClass}`}>${room.categoryLabel}</span>
          <span className=${`status-badge ${isBooked ? "booked" : ""}`}>
            ${isBooked ? "Booked" : "Available"}
          </span>
        </div>
        <div className="room-view-overlay">
          <span className="room-view-badge">
            ${activeViewIdx + 1}/${views.length} • ${currentView.label}
          </span>
          <div className="room-view-arrows">
            <button
              type="button"
              className="room-view-arrow"
              aria-label=${`Previous photo view of ${room.name}`}
              onClick=${(e) => cycleView(e, -1)}
            >
              ‹
            </button>
            <button
              type="button"
              className="room-view-arrow"
              aria-label=${`Next photo view of ${room.name}`}
              onClick=${(e) => cycleView(e, 1)}
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <div className="card-photo-thumbs card-photo-views-4" aria-label=${`${room.name} 4 photo views`}>
        ${views.map(
          (view, idx) => html`
            <button
              key=${`${room.id}-thumb-${idx}`}
              type="button"
              className=${`thumb-btn thumb-view-btn ${activeViewIdx === idx ? "active" : ""}`}
              onClick=${() => setActiveViewIdx(idx)}
              aria-label=${`View ${view.label} of ${room.name}`}
            >
              <img src=${view.src} alt=${`${room.name} ${view.label}`} loading="lazy" />
              <span className="thumb-view-label">${view.label.split(" ")[0]}</span>
            </button>
          `
        )}
      </div>

      <div className="room-body">
        <div className="room-head">
          <h3>${room.name}</h3>
          <span className="room-number">Room ${room.roomNumber}</span>
        </div>

        <p className="room-desc">${room.description}</p>

        <div className="room-meta">
          <span>🛏️ ${room.bedType}</span>
          <span>👥 Up to ${room.maxGuests} ${room.maxGuests === 1 ? "Guest" : "Guests"}</span>
          <span>📐 ${room.sizeSqFt} sq.ft</span>
        </div>

        <div className="amenity-list">
          ${room.amenities.map(
            (item) => html`<span key=${item} className="amenity-chip">${item}</span>`
          )}
        </div>

        ${Array.isArray(room.specialFeatures) && room.specialFeatures.length > 0
          ? html`
              <div className="room-special-box">
                <span className="room-special-title">✨ Special Features</span>
                <ul className="room-special-list">
                  ${room.specialFeatures.map(
                    (feat) => html`<li key=${feat}>${feat}</li>`
                  )}
                </ul>
              </div>
            `
          : null}

        <div className="room-footer">
          <div className="price-block">
            <strong>${formatINR(room.pricePerNight)}</strong>
            <span>/ night</span>
          </div>

          <div className="card-actions">
            <button type="button" className="btn btn-outline" onClick=${() => onOpenDetails(room.id)}>
              Photo & Info
            </button>
            <button
              type="button"
              className=${`btn ${bookBtnClass}`}
              onClick=${() => onOpenBooking(room.id)}
            >
              ${isBooked ? "Book Again" : "Book Now"}
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function RoomsSection({
  filter,
  onFilterChange,
  search,
  onSearchChange,
  minGuests,
  onMinGuestsChange,
  maxPrice,
  onMaxPriceChange,
  sort,
  onSortChange,
  rooms,
  bookings,
  availCheckIn,
  availCheckOut,
  onAvailCheckInChange,
  onAvailCheckOutChange,
  onCheckAvailability,
  onResetAvailability,
  unavailableRoomIds,
  availabilityLabel,
  checkingAvailability,
  onOpenDetails,
  onOpenBooking,
  onResetFilters
}) {
  return html`
    <section className="section" id="rooms">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">
            ${filter === "ac" ? "AC Room Page" : filter === "non-ac" ? "Non-AC Room Page" : "Our Accommodations"}
          </span>
          <h2 className="section-title">
            ${filter === "ac"
              ? "❄️ Luxury AC Rooms — Inverter Split Cooling"
              : filter === "non-ac"
              ? "🌿 Comfortable Non-AC Rooms — Budget Friendly"
              : "Choose Your AC or Non-AC Room"}
          </h2>
          <p className="section-subtitle">
            Switch between dedicated AC & Non-AC room pages, check live date-range room availability, and book online.
          </p>
        </div>

        <div className="page-switch-bar" role="navigation" aria-label="Room category pages">
          <button
            type="button"
            className=${`page-switch-pill ${filter === "all" ? "active-home" : ""}`}
            onClick=${() => onFilterChange("all")}
          >
            🏨 All Rooms Page (8)
          </button>
          <button
            type="button"
            className=${`page-switch-pill ${filter === "ac" ? "active-ac" : ""}`}
            onClick=${() => onFilterChange("ac")}
          >
            ❄️ AC Rooms Page (4)
          </button>
          <button
            type="button"
            className=${`page-switch-pill ${filter === "non-ac" ? "active-nonac" : ""}`}
            onClick=${() => onFilterChange("non-ac")}
          >
            🌿 Non-AC Rooms Page (4)
          </button>
        </div>
      </div>

      <div className="rooms-left-wrap">
        ${filter === "ac" || filter === "non-ac"
          ? html`
              <div className=${`room-page-banner ${filter === "ac" ? "ac-banner" : "nonac-banner"}`}>
                <div>
                  <h3>
                    ${filter === "ac"
                      ? "Air-Conditioned Rooms & Family Suite (₹1,499 – ₹2,999)"
                      : "Fresh Airy Non-AC Rooms (₹799 – ₹1,499)"}
                  </h3>
                  <p>
                    ${filter === "ac"
                      ? "Includes whisper-quiet inverter split AC, Smart TV, attached 24-hr hot-water bathroom, high-speed Wi-Fi, and 4-angle room tour."
                      : "Includes high-speed ceiling fan, cross-ventilation windows, free Wi-Fi, attached bath, and instant cash/UPI booking."}
                  </p>
                </div>
                <button type="button" className="btn btn-outline" onClick=${() => onFilterChange("all")}>
                  ← View Both AC & Non-AC
                </button>
              </div>
            `
          : null}

        <form
          className="availability-checker-bar"
          onSubmit=${(e) => {
            e.preventDefault();
            onCheckAvailability && onCheckAvailability();
          }}
          aria-label="Check room availability for dates"
        >
          <div className="avail-field">
            <label htmlFor="availCheckIn">Check-in Date</label>
            <input
              type="date"
              id="availCheckIn"
              value=${availCheckIn}
              onChange=${(e) => onAvailCheckInChange(e.target.value)}
            />
          </div>
          <div className="avail-field">
            <label htmlFor="availCheckOut">Check-out Date</label>
            <input
              type="date"
              id="availCheckOut"
              min=${availCheckIn}
              value=${availCheckOut}
              onChange=${(e) => onAvailCheckOutChange(e.target.value)}
            />
          </div>
          <div className="avail-field">
            <label htmlFor="availGuests">Guests</label>
            <select
              id="availGuests"
              value=${minGuests}
              onChange=${(e) => onMinGuestsChange(Number(e.target.value))}
            >
              <option value="1">1+ Guest</option>
              <option value="2">2+ Guests</option>
              <option value="3">3+ Guests</option>
              <option value="4">4 Guests</option>
            </select>
          </div>
          <button type="submit" className="btn btn-emerald" disabled=${checkingAvailability}>
            ${checkingAvailability ? "Checking..." : "📅 Check Availability"}
          </button>
          <button type="button" className="btn btn-outline" onClick=${onResetAvailability}>
            Reset
          </button>
        </form>

        ${availabilityLabel
          ? html`
              <div className="avail-status-banner">
                <span>✓ ${availabilityLabel}</span>
                <small>Rooms occupied on these dates are marked Booked; all green rooms can be booked right now.</small>
              </div>
            `
          : null}

        <div className="rooms-toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Room category filter">
            <button
              type="button"
              className=${`tab-btn ${filter === "all" ? "active" : ""}`}
              data-filter="all"
              onClick=${() => onFilterChange("all")}
            >
              All Rooms
            </button>
            <button
              type="button"
              className=${`tab-btn ${filter === "ac" ? "active" : ""}`}
              data-filter="ac"
              onClick=${() => onFilterChange("ac")}
            >
              AC Rooms
            </button>
            <button
              type="button"
              className=${`tab-btn ${filter === "non-ac" ? "active" : ""}`}
              data-filter="non-ac"
              onClick=${() => onFilterChange("non-ac")}
            >
              Non-AC Rooms
            </button>
          </div>

          <div className="toolbar-right">
            <input
              type="search"
              className="search-input"
              placeholder="Search rooms, beds, Wi-Fi..."
              aria-label="Search rooms"
              value=${search}
              onChange=${(e) => onSearchChange(e.target.value)}
            />
            <select
              className="sort-select"
              aria-label="Filter by guests"
              value=${minGuests}
              onChange=${(e) => onMinGuestsChange(Number(e.target.value))}
            >
              <option value="1">Guests: Any</option>
              <option value="2">2+ Guests</option>
              <option value="3">3+ Guests</option>
              <option value="4">4 Guests</option>
            </select>
            <select
              className="sort-select"
              aria-label="Filter by max price"
              value=${maxPrice}
              onChange=${(e) => onMaxPriceChange(Number(e.target.value))}
            >
              <option value="0">Budget: Any</option>
              <option value="1500">Under ₹1,500</option>
              <option value="2200">Under ₹2,200</option>
              <option value="3000">Under ₹3,000</option>
            </select>
            <select
              className="sort-select"
              aria-label="Sort rooms"
              value=${sort}
              onChange=${(e) => onSortChange(e.target.value)}
            >
              <option value="default">Sort: Room Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="capacity-desc">Capacity: Most Guests</option>
            </select>
          </div>
        </div>

        ${(() => {
          const acRooms = rooms.filter((room) => room.category === "ac");
          const nonAcRooms = rooms.filter((room) => room.category === "non-ac");

          if (rooms.length === 0) {
            return html`
              <div className="rooms-grid">
                <div className="empty-state">
                  <h3>No rooms match your filter</h3>
                  <p style=${{ margin: "8px 0 16px" }}>
                    Try switching between AC & Non-AC or clearing your search.
                  </p>
                  <button type="button" className="btn btn-primary" onClick=${onResetFilters}>
                    Show All Rooms
                  </button>
                </div>
              </div>
            `;
          }

          const renderColumn = (title, icon, sideClass, badgeClass, list) => html`
            <div className=${`rooms-side-panel ${sideClass}`}>
              <div className="side-panel-header">
                <div>
                  <span className="side-panel-tag">${badgeClass === "ac" ? "Climate Controlled" : "Budget & Breezy"}</span>
                  <h3>${icon} ${title}</h3>
                </div>
                <span className=${`type-badge ${badgeClass}`}>
                  ${list.length} ${list.length === 1 ? "Room" : "Rooms"}
                </span>
              </div>
              <div className="rooms-grid">
                ${list.map(
                  (room) => html`
                    <${RoomCard}
                      key=${room.id}
                      room=${room}
                      isBooked=${unavailableRoomIds
                        ? unavailableRoomIds.has(room.id)
                        : bookings.some((b) => b.roomId === room.id)}
                      onOpenDetails=${onOpenDetails}
                      onOpenBooking=${onOpenBooking}
                    />
                  `
                )}
              </div>
            </div>
          `;

          return html`
            <div className=${`rooms-split ${filter !== "all" ? "single-side" : ""}`}>
              ${filter !== "non-ac" && acRooms.length > 0
                ? renderColumn("AC Rooms", "❄️", "ac-side", "ac", acRooms)
                : null}
              ${filter !== "ac" && nonAcRooms.length > 0
                ? renderColumn("Non-AC Rooms", "🌿", "nonac-side", "non-ac", nonAcRooms)
                : null}
            </div>
          `;
        })()}
      </div>
    </section>
  `;
}

function GallerySection({ onOpenDetails }) {
  return html`
    <section className="section section-alt" id="gallery">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Photo Tour</span>
          <h2 className="section-title">Explore Our Room Photos</h2>
          <p className="section-subtitle">
            Take a closer look inside our AC and Non-AC rooms. Click any photo to view details or book.
          </p>
        </div>

        <div className="gallery-grid">
          ${GALLERY_PHOTOS.map(
            (item, idx) => html`
              <div
                key=${`${item.roomId}-${idx}`}
                className="gallery-card"
                onClick=${() => onOpenDetails(item.roomId)}
              >
                <img src=${item.image} alt=${item.title} loading="lazy" />
                <div className="gallery-overlay">
                  <div>
                    <h4>${item.title}</h4>
                    <span>${item.subtitle}</span>
                  </div>
                  <span className=${`type-badge ${item.category === "ac" ? "ac" : "non-ac"}`}>
                    ${item.categoryLabel}
                  </span>
                </div>
              </div>
            `
          )}
        </div>
      </div>
    </section>
  `;
}

function CompareSection({ onQuickFilter }) {
  return html`
    <section className="section" id="compare">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Side-by-Side Guide</span>
          <h2 className="section-title">AC Rooms vs Non-AC Rooms</h2>
          <p className="section-subtitle">
            Every room at SK Rooms meets our strict cleanliness and safety standards. Pick the climate setup that fits your budget.
          </p>
        </div>

        <div className="compare-grid">
          <article className="compare-card ac-theme">
            <div className="compare-header">
              <h3>AC Rooms</h3>
              <span className="compare-price">₹1,499 – ₹2,999 / night</span>
            </div>
            <p>
              Ideal for warm days, business travelers, and families seeking silent split air-conditioning and extra indoor comfort.
            </p>
            <ul className="compare-list">
              <li><span className="check-dot ac">✓</span> Whisper-quiet Inverter Split AC</li>
              <li><span className="check-dot ac">✓</span> Smart LED TV & High-Speed Wi-Fi</li>
              <li><span className="check-dot ac">✓</span> 24/7 Hot & Cold Attached Bathroom</li>
              <li><span className="check-dot ac">✓</span> Mini-fridge & Electric Kettle (Deluxe/Suite)</li>
              <li><span className="check-dot ac">✓</span> Complimentary Morning Tea & Toiletries</li>
            </ul>
            <a href="#rooms" className="btn btn-primary" onClick=${() => onQuickFilter("ac")}>
              View AC Rooms
            </a>
          </article>

          <article className="compare-card nonac-theme">
            <div className="compare-header">
              <h3>Non-AC Rooms</h3>
              <span className="compare-price">₹799 – ₹1,499 / night</span>
            </div>
            <p>
              Great value for solo travelers, students, and short stays featuring high-speed ceiling fans and airy cross-ventilated windows.
            </p>
            <ul className="compare-list">
              <li><span className="check-dot non-ac">✓</span> High-Speed Ceiling Fan & Mosquito-Mesh Windows</li>
              <li><span className="check-dot non-ac">✓</span> Free High-Speed Wi-Fi & Study Desk</li>
              <li><span className="check-dot non-ac">✓</span> Clean Attached Bathroom with Hot Water</li>
              <li><span className="check-dot non-ac">✓</span> Fresh Sanitized Linens & Daily Housekeeping</li>
              <li><span className="check-dot non-ac">✓</span> Uninterrupted Inverter Power Backup</li>
            </ul>
            <a href="#rooms" className="btn btn-emerald" onClick=${() => onQuickFilter("non-ac")}>
              View Non-AC Rooms
            </a>
          </article>
        </div>
      </div>
    </section>
  `;
}

function FacilitiesSection() {
  return html`
    <section className="section section-alt" id="facilities">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Why Stay With Us</span>
          <h2 className="section-title">Included Property Facilities</h2>
          <p className="section-subtitle">
            Thoughtful essentials available for both AC and Non-AC guests throughout your stay.
          </p>
        </div>

        <div className="facilities-grid">
          <div className="facility-card">
            <div className="facility-icon">📶</div>
            <h3>Free High-Speed Wi-Fi</h3>
            <p>Reliable fiber internet across all floors for work calls and streaming.</p>
          </div>
          <div className="facility-card">
            <div className="facility-icon">⚡</div>
            <h3>24/7 Power Backup</h3>
            <p>Automatic generator and inverter support so lights, fans, and AC stay steady.</p>
          </div>
          <div className="facility-card">
            <div className="facility-icon">🚗</div>
            <h3>Free Safe Parking</h3>
            <p>Dedicated two-wheeler and car parking with 24-hour CCTV surveillance.</p>
          </div>
          <div className="facility-card">
            <div className="facility-icon">🧼</div>
            <h3>Daily Housekeeping</h3>
            <p>Freshly laundered towels, sanitized bathrooms, and spotless room upkeep.</p>
          </div>
        </div>
      </div>
    </section>
  `;
}

function LocationSection() {
  const [selectedPlace, setSelectedPlace] = useState(ASR_LANDMARKS[0]);
  const encodedQuery = encodeURIComponent(selectedPlace.mapQuery);
  const embedUrl = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=12&ie=UTF8&iwloc=&output=embed`;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  return html`
    <section className="section" id="location">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Alluri Sitharama Raju (ASR) District</span>
          <h2 className="section-title">Location & Surrounding Places</h2>
          <p className="section-subtitle">
            Located in Paderu, ASR District, Andhra Pradesh — close to Araku Valley, Lambasinghi, Vanajangi Hills, and Borra Caves.
          </p>
        </div>

        <div className="location-grid">
          <div className="landmarks-card">
            <h3>Nearby Attractions in ASR District</h3>
            <p className="landmarks-sub">
              Click any place below to preview its location on the map.
            </p>

            <div className="landmarks-list">
              ${ASR_LANDMARKS.map(
                (place) => html`
                  <button
                    key=${place.id}
                    type="button"
                    className=${`landmark-item ${selectedPlace.id === place.id ? "active" : ""}`}
                    onClick=${() => setSelectedPlace(place)}
                  >
                    <div className="landmark-top">
                      <strong>📍 ${place.name}</strong>
                      <span className="distance-pill">${place.distance}</span>
                    </div>
                    <span className="landmark-note">${place.note}</span>
                  </button>
                `
              )}
            </div>
          </div>

          <div className="map-card">
            <div className="map-card-head">
              <div>
                <h3>Map Location</h3>
                <p>${selectedPlace.name}</p>
              </div>
              <a
                href=${externalMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Open Google Maps
              </a>
            </div>

            <div className="map-frame-wrap">
              <iframe
                title=${`Map of ${selectedPlace.name}`}
                src=${embedUrl}
                className="map-frame"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function ReviewsSection({ reviews, currentUser, onSubmitReview }) {
  const [catFilter, setCatFilter] = useState("all");
  const [guestName, setGuestName] = useState(currentUser ? currentUser.name : "");
  const [roomId, setRoomId] = useState("ac-standard");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser && !guestName) {
      setGuestName(currentUser.name);
    }
  }, [currentUser]);

  const filteredReviews = useMemo(
    () =>
      reviews.filter((r) => catFilter === "all" || r.category === catFilter),
    [reviews, catFilter]
  );

  const avgRating = useMemo(() => {
    if (!reviews.length) return "5.0";
    const sum = reviews.reduce((s, r) => s + Number(r.rating || 5), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || guestName.trim().length < 2 || comment.trim().length < 4) return;
    setSubmitting(true);
    const ok = await onSubmitReview({
      guestName: guestName.trim(),
      roomId,
      rating,
      comment: comment.trim()
    });
    setSubmitting(false);
    if (ok) {
      setComment("");
      setRating(5);
    }
  };

  return html`
    <section className="section section-alt" id="reviews">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Verified Guest Feedback</span>
          <h2 className="section-title">Customer Reviews & Ratings</h2>
          <p className="section-subtitle">
            Read real guest feedback from AC & Non-AC stays at SK Rooms Paderu, or leave your own rating.
          </p>
        </div>

        <div className="reviews-summary-bar">
          <div className="reviews-score">
            <strong>${avgRating} ★</strong>
            <div>
              <strong style=${{ fontSize: "1rem", color: "#ffffff" }}>Guest Satisfaction</strong>
              <span>Based on ${reviews.length} verified reviews</span>
            </div>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Filter customer reviews">
            <button
              type="button"
              className=${`tab-btn ${catFilter === "all" ? "active" : ""}`}
              onClick=${() => setCatFilter("all")}
            >
              All Reviews
            </button>
            <button
              type="button"
              className=${`tab-btn ${catFilter === "ac" ? "active" : ""}`}
              data-filter="ac"
              onClick=${() => setCatFilter("ac")}
            >
              AC Stays
            </button>
            <button
              type="button"
              className=${`tab-btn ${catFilter === "non-ac" ? "active" : ""}`}
              data-filter="non-ac"
              onClick=${() => setCatFilter("non-ac")}
            >
              Non-AC Stays
            </button>
          </div>
        </div>

        <div className="reviews-layout">
          <div className="reviews-grid">
            ${filteredReviews.map(
              (rev) => html`
                <article key=${rev.id} className="review-card">
                  <div className="review-card-head">
                    <div>
                      <strong>${rev.guestName}</strong>
                      <div className="review-room-tag">${rev.roomName || "SK Rooms Stay"}</div>
                    </div>
                    <span className="review-stars" aria-label=${`${rev.rating} out of 5 stars`}>
                      ${"★".repeat(Number(rev.rating || 5))}${"☆".repeat(5 - Number(rev.rating || 5))}
                    </span>
                  </div>
                  <p className="review-comment">“${rev.comment}”</p>
                </article>
              `
            )}
          </div>

          <form className="review-form-card quick-form" onSubmit=${handleSubmit}>
            <h3 style=${{ color: "#ffffff", fontFamily: "'Playfair Display', serif", fontSize: "1.22rem" }}>
              ✍️ Write a Customer Review
            </h3>
            <div className="field">
              <label htmlFor="reviewGuestName">Your Name</label>
              <input
                type="text"
                id="reviewGuestName"
                placeholder="Enter your name"
                required
                minLength="2"
                value=${guestName}
                onChange=${(e) => setGuestName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="reviewRoomSelect">Room Stayed In</label>
              <select
                id="reviewRoomSelect"
                value=${roomId}
                onChange=${(e) => setRoomId(e.target.value)}
              >
                ${ROOMS.map(
                  (r) => html`<option key=${r.id} value=${r.id}>Room ${r.roomNumber} • ${r.name}</option>`
                )}
              </select>
            </div>
            <div className="field">
              <label>Your Star Rating</label>
              <div className="star-picker">
                ${[1, 2, 3, 4, 5].map(
                  (star) => html`
                    <button
                      key=${star}
                      type="button"
                      className=${`star-pick-btn ${rating >= star ? "active" : ""}`}
                      onClick=${() => setRating(star)}
                      aria-label=${`Rate ${star} stars`}
                    >
                      ${star}★
                    </button>
                  `
                )}
              </div>
            </div>
            <div className="field">
              <label htmlFor="reviewComment">Review Comment</label>
              <textarea
                id="reviewComment"
                rows="3"
                placeholder="Share your experience with cleanliness, AC cooling, check-in, or service..."
                required
                minLength="4"
                value=${comment}
                onChange=${(e) => setComment(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-accent" disabled=${submitting}>
              ${submitting ? "Publishing Review..." : "Submit Review"}
            </button>
          </form>
        </div>
      </div>
    </section>
  `;
}

function ContactSection({ onNotify }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const sender = name.trim();
    const senderPhone = phone.trim();
    const msgText = message.trim();

    sendBackgroundEmail({
      _subject: `SK Rooms Inquiry from ${sender}`,
      name: sender,
      phone: senderPhone,
      message: msgText
    });

    apiRequest("/api/inquiries", {
      method: "POST",
      body: JSON.stringify({ name: sender, phone: senderPhone, message: msgText })
    }).catch(() => {});

    const whatsappText = `Hello SK Rooms,\nNew Inquiry from ${sender} (${senderPhone}):\n${msgText}`;
    window.open(getWhatsAppUrl(whatsappText), "_blank", "noopener,noreferrer");

    setName("");
    setPhone("");
    setMessage("");
    onNotify(`Thank you, ${sender}! Opening WhatsApp & sending inquiry to SK Rooms.`);
  };

  return html`
    <section className="section" id="contact">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Get In Touch</span>
          <h2 className="section-title">Contact SK Rooms</h2>
          <p className="section-subtitle">
            Planning a group booking, early check-in, or extended stay? Send us a quick message.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-info">
            <h3 style=${{ fontFamily: "'Playfair Display', serif", color: "#ffffff", fontSize: "1.4rem" }}>
              Front Desk & Location
            </h3>
            <p style=${{ color: "var(--text-muted)", fontSize: "0.92rem", marginTop: "6px" }}>
              Walk-ins are welcome 24 hours a day. Advance booking is recommended on weekends.
            </p>

            <div className="contact-items">
              <div className="contact-item">
                <strong>Address</strong>
                <span>No. 42, Main Bazaar Road, Near Central Bus Stand, Paderu, ASR District, AP 531024</span>
              </div>
              <div className="contact-item">
                <strong>Phone / WhatsApp</strong>
                <span>6281324877</span>
              </div>
              <div className="contact-item">
                <strong>Email</strong>
                <span>thangulasiva84@gmail.com</span>
              </div>
              <div className="contact-item">
                <strong>Check-in / Check-out</strong>
                <span>Check-in: 12:00 PM • Check-out: 11:00 AM</span>
              </div>
            </div>
          </div>

          <div className="contact-form-card">
            <form className="quick-form" onSubmit=${handleSubmit}>
              <div className="form-row-2">
                <div className="field">
                  <label htmlFor="contactName">Your Name</label>
                  <input
                    type="text"
                    id="contactName"
                    placeholder="e.g. Karthik R."
                    required
                    value=${name}
                    onChange=${(e) => setName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="contactPhone">Phone Number</label>
                  <input
                    type="tel"
                    id="contactPhone"
                    placeholder="e.g. 9876543210"
                    required
                    value=${phone}
                    onChange=${(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="contactMessage">Inquiry Details</label>
                <textarea
                  id="contactMessage"
                  rows="4"
                  placeholder="Ask about AC/Non-AC availability, group rates, or early check-in..."
                  required
                  value=${message}
                  onChange=${(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-accent">Send Inquiry via WhatsApp</button>
              <div className="notify-actions">
                <a
                  href=${getWhatsAppUrl(`Hello SK Rooms, I would like to inquire about AC/Non-AC rooms.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  💬 Chat on WhatsApp
                </a>
                <a
                  href=${getEmailUrl("SK Rooms Room Inquiry", "Hello SK Rooms,\nI would like to inquire about room availability.")}
                  className="btn btn-outline"
                >
                  ✉️ Email Us
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;
}

function DetailsModal({ room, onClose, onBook }) {
  const [activeViewIdx, setActiveViewIdx] = useState(0);

  useEffect(() => {
    if (room) setActiveViewIdx(0);
  }, [room]);

  if (!room) return null;
  const badgeClass = room.category === "ac" ? "ac" : "non-ac";
  const views = getRoomViews(room);
  const currentView = views[activeViewIdx] || views[0];

  const cycleView = (step) => {
    setActiveViewIdx((prev) => (prev + step + views.length) % views.length);
  };

  return html`
    <div
      className="modal-backdrop open"
      aria-hidden="false"
      onClick=${(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="detailsModalTitle">
        <div className="modal-header">
          <h3 id="detailsModalTitle">${room.name} (Room ${room.roomNumber})</h3>
          <button type="button" className="close-btn" aria-label="Close" onClick=${onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="details-view-stage">
            <img
              src=${currentView.src}
              alt=${`${room.name} - ${currentView.label}`}
              className="details-image"
            />
            <span className="room-view-badge details-view-counter">
              View ${activeViewIdx + 1} of ${views.length} • ${currentView.label}
            </span>
            <button
              type="button"
              className="details-stage-arrow left"
              aria-label="Previous room view"
              onClick=${() => cycleView(-1)}
            >
              ‹
            </button>
            <button
              type="button"
              className="details-stage-arrow right"
              aria-label="Next room view"
              onClick=${() => cycleView(1)}
            >
              ›
            </button>
          </div>
          <div className="modal-photo-views-4">
            ${views.map(
              (view, idx) => html`
                <button
                  key=${`detail-thumb-${idx}`}
                  type="button"
                  className=${`thumb-btn thumb-view-btn ${activeViewIdx === idx ? "active" : ""}`}
                  onClick=${() => setActiveViewIdx(idx)}
                >
                  <img src=${view.src} alt=${`${room.name} ${view.label}`} />
                  <span className="thumb-view-label">${view.label}</span>
                </button>
              `
            )}
          </div>
          <div style=${{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span className=${`type-badge ${badgeClass}`}>${room.categoryLabel}</span>
            <strong style=${{ fontSize: "1.3rem", color: "var(--primary)" }}>
              ${formatINR(room.pricePerNight)} / night
            </strong>
          </div>
          <p style=${{ color: "var(--text-muted)", marginBottom: "14px" }}>${room.description}</p>
          <div className="room-meta" style=${{ marginBottom: "16px" }}>
            <span>🛏️ ${room.bedType}</span>
            <span>👥 Max ${room.maxGuests} Guests</span>
            <span>📐 ${room.sizeSqFt} sq.ft</span>
          </div>
          <h4 style=${{ fontSize: "0.92rem", color: "#ffffff", marginBottom: "8px" }}>
            Room Amenities
          </h4>
          <div className="amenity-list" style=${{ marginBottom: "16px" }}>
            ${room.amenities.map(
              (item) => html`<span key=${item} className="amenity-chip">${item}</span>`
            )}
          </div>
          ${Array.isArray(room.specialFeatures) && room.specialFeatures.length > 0
            ? html`
                <div className="room-special-box modal-special-box">
                  <span className="room-special-title">✨ Special Features</span>
                  <ul className="room-special-list">
                    ${room.specialFeatures.map(
                      (feat) => html`<li key=${feat}>${feat}</li>`
                    )}
                  </ul>
                </div>
              `
            : null}
          <button type="button" className="btn btn-accent" style=${{ width: "100%" }} onClick=${() => onBook(room.id)}>
            Proceed to Book This Room
          </button>
        </div>
      </div>
    </div>
  `;
}

function BookingModal({ room, currentUser, defaultCheckIn, defaultCheckOut, onClose, onConfirm, onSendNotification, onOpenReceipt }) {
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guests, setGuests] = useState(1);
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [requests, setRequests] = useState("");
  const [paymentMode, setPaymentMode] = useState("UPI Payment");
  const [paymentRef, setPaymentRef] = useState("");
  const [notifyVia, setNotifyVia] = useState("whatsapp");
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [activePhoto, setActivePhoto] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (room) {
      setGuests(Math.min(2, room.maxGuests));
      setCheckIn(defaultCheckIn);
      setCheckOut(defaultCheckOut);
      setActivePhoto(room.image);
      setPaymentMode("UPI Payment");
      setPaymentRef("");
      setConfirmedBooking(null);
      setSubmitting(false);
      setError("");
      if (currentUser) {
        setGuestName(currentUser.name || "");
        setGuestPhone(currentUser.phone || "");
        setGuestEmail(currentUser.email || "");
      }
    }
  }, [room, currentUser, defaultCheckIn, defaultCheckOut]);

  const pricing = useMemo(() => {
    if (!room) return { nights: 0, subtotal: 0, tax: 0, total: 0 };
    const nights = calculateNights(checkIn, checkOut);
    if (nights <= 0) return { nights: 0, subtotal: 0, tax: 0, total: 0 };
    const subtotal = room.pricePerNight * nights;
    const tax = Math.round(subtotal * GST_RATE);
    return { nights, subtotal, tax, total: subtotal + tax };
  }, [room, checkIn, checkOut]);

  if (!room) return null;

  const handleCheckInChange = (nextCheckIn) => {
    setCheckIn(nextCheckIn);
    if (nextCheckIn && (!checkOut || calculateNights(nextCheckIn, checkOut) <= 0)) {
      const nextDate = new Date(`${nextCheckIn}T00:00:00`);
      if (!Number.isNaN(nextDate.getTime())) {
        nextDate.setDate(nextDate.getDate() + 1);
        setCheckOut(formatDateInput(nextDate));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (guestName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    const phoneClean = guestPhone.replace(/\D/g, "");
    if (phoneClean.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    const emailTrimmed = guestEmail.trim();
    if (emailTrimmed && !emailTrimmed.includes("@")) {
      setError("Please enter a valid email address or leave it blank.");
      return;
    }

    if (pricing.nights <= 0) {
      setError("Please choose a check-out date after the check-in date.");
      return;
    }

    const bookingPayload = {
      roomId: room.id,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      guestEmail: emailTrimmed,
      guests: Number(guests),
      checkIn,
      checkOut,
      paymentMode,
      paymentRef: paymentRef.trim(),
      requests: requests.trim()
    };

    setSubmitting(true);
    let newBooking = null;
    let serverNotifications = null;
    try {
      const apiRes = await apiRequest("/api/bookings", {
        method: "POST",
        body: JSON.stringify(bookingPayload)
      });
      if (apiRes && apiRes.booking) {
        newBooking = apiRes.booking;
        if (Array.isArray(apiRes.notifications)) {
          serverNotifications = apiRes.notifications;
        }
      }
    } catch (err) {
      if (err.status && err.status >= 400 && err.status < 500) {
        setSubmitting(false);
        setError(err.message);
        return;
      }
    }

    if (!newBooking) {
      const bookingNum = Math.floor(1000 + Math.random() * 9000);
      const isCash = paymentMode.toLowerCase().includes("cash") || paymentMode.toLowerCase().includes("desk");
      newBooking = {
        bookingId: `SKR-${bookingNum}`,
        roomId: room.id,
        roomName: `${room.name} (Room ${room.roomNumber})`,
        category: room.category,
        categoryLabel: room.categoryLabel,
        ...bookingPayload,
        nights: pricing.nights,
        total: pricing.total,
        paymentStatus: isCash ? "Pay Cash at Desk" : "Paid",
        paymentRef: paymentRef.trim() || (isCash ? `CASH-DUE-${bookingNum}` : `UTR${Date.now().toString().slice(-8)}`),
        receiptNo: `RCPT-${bookingNum}`,
        statusStep: 1,
        createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
    }

    const msgText = buildBookingMessage(newBooking);

    sendBackgroundEmail({
      _subject: `New SK Rooms Booking: ${newBooking.bookingId} - ${newBooking.roomName}`,
      bookingId: newBooking.bookingId,
      room: newBooking.roomName,
      category: newBooking.categoryLabel,
      guestName: newBooking.guestName,
      phone: newBooking.guestPhone,
      email: newBooking.guestEmail || "Not provided",
      guests: newBooking.guests,
      checkIn: newBooking.checkIn,
      checkOut: newBooking.checkOut,
      nights: newBooking.nights,
      totalPayable: formatINR(newBooking.total),
      specialRequests: newBooking.requests || "None"
    });

    setSubmitting(false);
    onConfirm(newBooking, serverNotifications);
    setConfirmedBooking(newBooking);

    if (notifyVia === "whatsapp") {
      try {
        window.open(getWhatsAppUrl(msgText), "_blank", "noopener,noreferrer");
      } catch {
        // Ignore popup blocks; confirmation screen already displays WhatsApp link
      }
    } else if (notifyVia === "email") {
      try {
        window.open(
          getEmailUrl(`Room Booking ${newBooking.bookingId} - ${newBooking.roomName}`, msgText),
          "_blank",
          "noopener,noreferrer"
        );
      } catch {
        // Ignore popup blocks; confirmation screen already displays Email link
      }
    }
  };

  return html`
    <div
      className="modal-backdrop open"
      aria-hidden="false"
      onClick=${(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="bookingModalTitle">
        <div className="modal-header">
          <h3 id="bookingModalTitle">
            ${confirmedBooking ? "Booking Confirmed!" : "Book Your Room"}
          </h3>
          <button type="button" className="close-btn" aria-label="Close" onClick=${onClose}>✕</button>
        </div>
        <div className="modal-body">
          ${confirmedBooking
            ? html`
                <div className="confirm-box">
                  <span className="confirm-badge">
                    ✓ Reservation Saved • ${confirmedBooking.receiptNo || `RCPT-${confirmedBooking.bookingId.replace(/^SKR-/, "")}`}
                  </span>
                  <h4>Booking ID: ${confirmedBooking.bookingId}</h4>
                  <p>
                    ${confirmedBooking.roomName} • ${confirmedBooking.checkIn} to{" "}
                    ${confirmedBooking.checkOut} (${confirmedBooking.nights}{" "}
                    ${confirmedBooking.nights === 1 ? "night" : "nights"})
                  </p>
                  <p style=${{ fontWeight: 800, color: "#ffffff", marginTop: "6px" }}>
                    Total: ${formatINR(confirmedBooking.total)} • ${confirmedBooking.paymentMode} (
                    ${confirmedBooking.paymentStatus || "Paid"})
                  </p>
                </div>

                <div className="notify-actions" style=${{ marginBottom: "12px" }}>
                  <button
                    type="button"
                    className="btn btn-emerald"
                    onClick=${() => onOpenReceipt && onOpenReceipt(confirmedBooking)}
                  >
                    🧾 View / Print Payment Receipt
                  </button>
                </div>

                <div className="confirm-notif-strip">
                  <strong>🔔 Email & SMS Notifications Queued</strong>
                  <div className="notif-type-row">
                    <span className="notif-type-badge type-booking_confirmation">
                      ✓ Booking Confirmation
                    </span>
                    ${!String(confirmedBooking.paymentMode || "").toLowerCase().includes("desk")
                      ? html`
                          <span className="notif-type-badge type-payment_confirmation">
                            ✓ Payment Confirmation (${confirmedBooking.paymentMode})
                          </span>
                        `
                      : null}
                  </div>
                  <div className="notif-mini-actions">
                    <a
                      href=${getSmsUrl(
                        confirmedBooking.guestPhone,
                        buildNotificationContent("booking_confirmation", confirmedBooking).message
                      )}
                      className="notif-mini-link"
                    >
                      📱 Send SMS Confirmation
                    </a>
                    <button
                      type="button"
                      className="notif-mini-link"
                      onClick=${() => onSendNotification && onSendNotification(confirmedBooking, "checkin_reminder")}
                    >
                      ⏰ Send Check-In Reminder
                    </button>
                    <button
                      type="button"
                      className="notif-mini-link"
                      onClick=${() => onSendNotification && onSendNotification(confirmedBooking, "payment_confirmation")}
                    >
                      💳 Send Payment Receipt
                    </button>
                  </div>
                </div>

                <p style=${{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: "12px" }}>
                  Send this booking message directly to SK Rooms on WhatsApp or Email:
                </p>

                <div className="notify-actions" style=${{ marginBottom: "10px" }}>
                  <a
                    href=${getWhatsAppUrl(buildBookingMessage(confirmedBooking))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp"
                  >
                    💬 Send on WhatsApp (6281324877)
                  </a>
                  <a
                    href=${getEmailUrl(
                      `Room Booking ${confirmedBooking.bookingId} - ${confirmedBooking.roomName}`,
                      buildBookingMessage(confirmedBooking)
                    )}
                    className="btn btn-primary"
                  >
                    ✉️ Send via Email
                  </a>
                </div>

                <button type="button" className="btn btn-outline" style=${{ width: "100%" }} onClick=${onClose}>
                  Done
                </button>
              `
            : html`
                <div className="booking-photo-preview">
                  <img src=${activePhoto || room.image} alt=${room.name} className="booking-preview-main" />
                  <div className="modal-photo-views-4">
                    ${getRoomViews(room).map(
                      (view, idx) => html`
                        <button
                          key=${`book-thumb-${idx}`}
                          type="button"
                          className=${`thumb-btn thumb-view-btn ${(activePhoto || room.image) === view.src ? "active" : ""}`}
                          onClick=${() => setActivePhoto(view.src)}
                        >
                          <img src=${view.src} alt=${`${room.name} ${view.label}`} />
                          <span className="thumb-view-label">${view.label}</span>
                        </button>
                      `
                    )}
                  </div>
                </div>
                <form className="quick-form" noValidate onSubmit=${handleSubmit}>
            <div className="field">
              <label htmlFor="bookingRoomName">Selected Room</label>
              <input
                type="text"
                id="bookingRoomName"
                readOnly
                style=${{ background: "#18181d", color: "#ffffff", fontWeight: 700 }}
                value=${`${room.name} (${room.categoryLabel} • ${formatINR(room.pricePerNight)}/night)`}
              />
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="guestName">Full Name</label>
                <input
                  type="text"
                  id="guestName"
                  placeholder="Enter your full name"
                  required
                  value=${guestName}
                  onChange=${(e) => setGuestName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="guestPhone">Mobile Number</label>
                <input
                  type="tel"
                  id="guestPhone"
                  placeholder="10-digit phone number"
                  required
                  value=${guestPhone}
                  onChange=${(e) => setGuestPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="guestEmail">Email Address (Optional)</label>
                <input
                  type="email"
                  id="guestEmail"
                  placeholder="you@example.com (optional)"
                  value=${guestEmail}
                  onChange=${(e) => setGuestEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="bookingGuests">Number of Guests</label>
                <select
                  id="bookingGuests"
                  value=${guests}
                  onChange=${(e) => setGuests(Number(e.target.value))}
                >
                  ${Array.from({ length: room.maxGuests }, (_, idx) => {
                    const count = idx + 1;
                    return html`
                      <option key=${count} value=${count}>
                        ${count} ${count === 1 ? "Guest" : "Guests"}
                      </option>
                    `;
                  })}
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="bookingCheckIn">Check-in Date</label>
                <input
                  type="date"
                  id="bookingCheckIn"
                  min=${defaultCheckIn}
                  required
                  value=${checkIn}
                  onChange=${(e) => handleCheckInChange(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="bookingCheckOut">Check-out Date</label>
                <input
                  type="date"
                  id="bookingCheckOut"
                  min=${checkIn || defaultCheckOut}
                  required
                  value=${checkOut}
                  onChange=${(e) => setCheckOut(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="guestRequests">Special Requests (Optional)</label>
              <input
                type="text"
                id="guestRequests"
                placeholder="Early check-in, extra pillow, ground floor..."
                value=${requests}
                onChange=${(e) => setRequests(e.target.value)}
              />
            </div>

            <div className="price-summary">
              <div className="summary-line">
                <span>
                  ${pricing.nights > 0
                    ? `${formatINR(room.pricePerNight)} × ${pricing.nights} ${pricing.nights === 1 ? "night" : "nights"}`
                    : "Select valid check-out date"}
                </span>
                <strong>${formatINR(pricing.subtotal)}</strong>
              </div>
              <div className="summary-line">
                <span>GST (12%)</span>
                <span>${formatINR(pricing.tax)}</span>
              </div>
              <div className="summary-line total">
                <span>Total Payable</span>
                <span>${formatINR(pricing.total)}</span>
              </div>
            </div>

            <div className="field">
              <label>Select Payment Option</label>
              <div className="payment-method-grid" role="radiogroup" aria-label="Payment method">
                ${PAYMENT_OPTIONS.map(
                  (opt) => html`
                    <button
                      key=${opt.value}
                      type="button"
                      className=${`payment-method-card ${paymentMode === opt.value ? "active" : ""}`}
                      onClick=${() => setPaymentMode(opt.value)}
                    >
                      <span className="payment-method-icon">${opt.icon}</span>
                      <span>
                        <strong>${opt.title}</strong>
                        <small>${opt.sub}</small>
                      </span>
                    </button>
                  `
                )}
              </div>
            </div>

            ${(() => {
              const upiUri = buildUpiUri(pricing.total, `SK Rooms ${room.roomNumber}`);
              const qrDataUrl = paymentMode === "QR Code Payment" ? createQrDataUrl(upiUri) : null;

              if (paymentMode === "UPI Payment") {
                return html`
                  <div className="payment-panel-box">
                    <div className="payment-upi-row">
                      <div>
                        <small style=${{ display: "block", color: "var(--text-muted)" }}>SK Rooms Official UPI ID</small>
                        <span className="payment-upi-id">${MERCHANT_UPI_ID}</span>
                      </div>
                      <a href=${upiUri} className="btn btn-emerald dash-book-btn">
                        📱 Open UPI App (${formatINR(pricing.total)})
                      </a>
                    </div>
                    <div className="field">
                      <label htmlFor="paymentRefInput">UPI Transaction / UTR ID (Optional)</label>
                      <input
                        type="text"
                        id="paymentRefInput"
                        placeholder="e.g. 432819048211 (auto-generated if blank)"
                        value=${paymentRef}
                        onChange=${(e) => setPaymentRef(e.target.value)}
                      />
                    </div>
                  </div>
                `;
              }

              if (paymentMode === "QR Code Payment") {
                return html`
                  <div className="payment-panel-box">
                    <div className="qr-preview-card">
                      <div className="qr-frame">
                        ${qrDataUrl
                          ? html`<img src=${qrDataUrl} alt=${`UPI QR Code for ${formatINR(pricing.total)}`} />`
                          : html`<span style=${{ color: "#000", fontSize: "0.75rem", fontWeight: 700, textAlign: "center" }}>UPI ID:<br />${MERCHANT_UPI_ID}</span>`}
                      </div>
                      <div className="qr-info">
                        <strong>Scan & Pay ${formatINR(pricing.total)}</strong>
                        <p>Scan using Google Pay, PhonePe, Paytm, or BHIM UPI.</p>
                        <span className="payment-upi-id">${MERCHANT_UPI_ID}</span>
                        <div className="field">
                          <label htmlFor="paymentRefQr">Payment Ref / UTR (Optional)</label>
                          <input
                            type="text"
                            id="paymentRefQr"
                            placeholder="Enter UTR after scanning (optional)"
                            value=${paymentRef}
                            onChange=${(e) => setPaymentRef(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                `;
              }

              if (paymentMode === "Cash Payment") {
                return html`
                  <div className="payment-panel-box">
                    <div className="payment-upi-row">
                      <strong style=${{ color: "#fde68a", fontSize: "0.88rem" }}>
                        💵 Pay ${formatINR(pricing.total)} in Cash at Hotel Desk
                      </strong>
                      <span className="payment-status-pill pending">Pay on Check-In</span>
                    </div>
                    <p className="dash-api-note">
                      Instant reservation & printable cash booking receipt will be generated now; settle cash when arriving at Main Bazaar Road, Paderu.
                    </p>
                  </div>
                `;
              }

              return html`
                <div className="payment-panel-box">
                  <div className="field">
                    <label htmlFor="paymentRefCard">Card Approval / Reference No. (Optional)</label>
                    <input
                      type="text"
                      id="paymentRefCard"
                      placeholder="Card swipe / last 4 digits (optional)"
                      value=${paymentRef}
                      onChange=${(e) => setPaymentRef(e.target.value)}
                    />
                  </div>
                </div>
              `;
            })()}

            <div className="field">
              <label htmlFor="notifyVia">Send Booking Message Via</label>
              <select
                id="notifyVia"
                value=${notifyVia}
                onChange=${(e) => setNotifyVia(e.target.value)}
              >
                <option value="whatsapp">WhatsApp (6281324877)</option>
                <option value="email">Email (thangulasiva84@gmail.com)</option>
                <option value="none">Instant Confirm Only</option>
              </select>
            </div>

            <p className="form-error">${error}</p>

            <button type="submit" className="btn btn-accent" style=${{ width: "100%" }} disabled=${submitting}>
              ${submitting ? "Confirming Booking..." : "Confirm Booking & Send Message"}
            </button>
          </form>
        `}
        </div>
      </div>
    </div>
  `;
}

function MyBookingsModal({ isOpen, bookings, onClose, onCancelBooking, onSendNotification, onOpenReceipt, onMarkPaid }) {
  if (!isOpen) return null;

  return html`
    <div
      className="modal-backdrop open"
      aria-hidden="false"
      onClick=${(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="myBookingsTitle">
        <div className="modal-header">
          <h3 id="myBookingsTitle">My Bookings</h3>
          <button type="button" className="close-btn" aria-label="Close" onClick=${onClose}>✕</button>
        </div>
        <div className="modal-body">
          ${bookings.length === 0
            ? html`
                <div style=${{ textAlign: "center", padding: "24px 8px", color: "var(--text-muted)" }}>
                  <p style=${{ marginBottom: "14px" }}>You haven't booked any rooms yet.</p>
                  <a href="#rooms" className="btn btn-accent" onClick=${onClose}>
                    Browse AC & Non-AC Rooms
                  </a>
                </div>
              `
            : html`
                <div className="booking-list">
                  ${bookings.map(
                    (booking) => html`
                      <div key=${booking.bookingId} className="booking-item">
                        <div className="booking-item-head">
                          <div>
                            <span className="booking-id">Booking ID: ${booking.bookingId}</span>
                            <h4 style=${{ color: "#ffffff", marginTop: "2px" }}>
                              ${booking.roomName}
                            </h4>
                          </div>
                          <span className=${`type-badge ${booking.category === "ac" ? "ac" : "non-ac"}`}>
                            ${booking.categoryLabel}
                          </span>
                        </div>
                        <div className="booking-details-text">
                          <span><strong>Guest:</strong> ${booking.guestName} (${booking.guestPhone})</span>
                          <span>
                            <strong>Dates:</strong> ${booking.checkIn} to ${booking.checkOut} (${booking.nights}{" "}
                            ${booking.nights === 1 ? "night" : "nights"})
                          </span>
                          <span>
                            <strong>Guests:</strong> ${booking.guests} • <strong>Total:</strong>{" "}
                            ${formatINR(booking.total)}
                          </span>
                          <span>
                            <strong>Payment:</strong> ${booking.paymentMode} •{" "}
                            <span className=${`payment-status-pill ${(booking.paymentStatus || "Paid") === "Paid" ? "paid" : "pending"}`}>
                              ${booking.paymentStatus || "Paid"}
                            </span>
                            ${booking.receiptNo ? ` • ${booking.receiptNo}` : ""}
                          </span>
                          ${booking.requests
                            ? html`<span><strong>Notes:</strong> ${booking.requests}</span>`
                            : null}
                        </div>
                        <div className="notif-mini-actions" style=${{ marginBottom: "10px" }}>
                          <button
                            type="button"
                            className="notif-mini-link"
                            onClick=${() => onOpenReceipt && onOpenReceipt(booking)}
                          >
                            🧾 Payment Receipt
                          </button>
                          ${(booking.paymentStatus || "Paid") !== "Paid"
                            ? html`
                                <button
                                  type="button"
                                  className="notif-mini-link"
                                  onClick=${() => onMarkPaid && onMarkPaid(booking)}
                                >
                                  💵 Mark Cash Paid
                                </button>
                              `
                            : null}
                          <button
                            type="button"
                            className="notif-mini-link"
                            onClick=${() => onSendNotification && onSendNotification(booking, "checkin_reminder")}
                          >
                            ⏰ Check-In Reminder
                          </button>
                          <button
                            type="button"
                            className="notif-mini-link"
                            onClick=${() => onSendNotification && onSendNotification(booking, "payment_confirmation")}
                          >
                            💳 Payment Confirm
                          </button>
                          <a
                            href=${getSmsUrl(
                              booking.guestPhone,
                              buildNotificationContent("booking_confirmation", booking).message
                            )}
                            className="notif-mini-link"
                          >
                            📱 SMS Guest
                          </a>
                        </div>
                        <div className="notify-actions">
                          <a
                            href=${getWhatsAppUrl(buildBookingMessage(booking))}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-whatsapp"
                            style=${{ padding: "7px 14px", fontSize: "0.84rem" }}
                          >
                            💬 WhatsApp
                          </a>
                          <a
                            href=${getEmailUrl(
                              `Room Booking ${booking.bookingId} - ${booking.roomName}`,
                              buildBookingMessage(booking),
                              booking.guestEmail || OWNER_EMAIL
                            )}
                            className="btn btn-outline"
                            style=${{ padding: "7px 14px", fontSize: "0.84rem" }}
                          >
                            ✉️ Email
                          </a>
                          <button
                            type="button"
                            className="btn btn-danger-outline"
                            onClick=${() => onCancelBooking(booking.bookingId)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    `
                  )}
                </div>
              `}
        </div>
      </div>
    </div>
  `;
}

function ReceiptModal({ booking, onClose }) {
  if (!booking) return null;
  const receiptNo = booking.receiptNo || `RCPT-${String(booking.bookingId || "").replace(/^SKR-/, "")}`;
  const isPaid =
    booking.paymentStatus === "Paid" ||
    (!String(booking.paymentMode || "").toLowerCase().includes("cash") &&
      !String(booking.paymentMode || "").toLowerCase().includes("desk") &&
      booking.paymentStatus !== "Pay Cash at Desk");
  const subtotal = Math.round(Number(booking.total || 0) / (1 + GST_RATE));
  const gstAmount = Math.max(0, Number(booking.total || 0) - subtotal);
  const receiptText = buildReceiptText(booking);

  return html`
    <div
      className="modal-backdrop open"
      aria-hidden="false"
      onClick=${(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal receipt-print-modal" role="dialog" aria-modal="true" aria-labelledby="receiptModalTitle">
        <div className="modal-header no-print">
          <h3 id="receiptModalTitle">🧾 Payment Receipt</h3>
          <button type="button" className="close-btn" aria-label="Close" onClick=${onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="receipt-sheet">
            <div className="receipt-head">
              <div>
                <strong className="receipt-brand">SK ROOMS</strong>
                <div className="receipt-sub">Main Bazaar Road, Paderu, ASR District, AP</div>
                <div className="receipt-sub">Phone: +91 6281324877 • thangulasiva84@gmail.com</div>
              </div>
              <div style=${{ textAlign: "right" }}>
                <span className=${`payment-status-pill ${isPaid ? "paid" : "pending"}`}>
                  ${isPaid ? "✓ PAID" : "PAY CASH AT DESK"}
                </span>
                <div className="receipt-sub" style=${{ marginTop: "4px" }}>
                  Receipt: ${receiptNo}
                </div>
              </div>
            </div>

            <div className="receipt-grid">
              <div>
                <span>Booking ID</span>
                <strong>${booking.bookingId}</strong>
              </div>
              <div>
                <span>Guest Name</span>
                <strong>${booking.guestName}</strong>
              </div>
              <div>
                <span>Mobile / Email</span>
                <strong>${booking.guestPhone}${booking.guestEmail ? ` • ${booking.guestEmail}` : ""}</strong>
              </div>
              <div>
                <span>Room & Category</span>
                <strong>${booking.roomName} (${booking.categoryLabel})</strong>
              </div>
              <div>
                <span>Check-In / Check-Out</span>
                <strong>${booking.checkIn} to ${booking.checkOut} (${booking.nights}N)</strong>
              </div>
              <div>
                <span>Payment Method</span>
                <strong>${booking.paymentMode}</strong>
              </div>
              <div>
                <span>Transaction / Ref ID</span>
                <strong>${booking.paymentRef || receiptNo}</strong>
              </div>
              <div>
                <span>Booked Time</span>
                <strong>${booking.createdAt || "Today"}</strong>
              </div>
            </div>

            <div className="receipt-totals">
              <div className="summary-line">
                <span>Room Charges (${booking.nights} ${booking.nights === 1 ? "night" : "nights"})</span>
                <strong>${formatINR(subtotal)}</strong>
              </div>
              <div className="summary-line">
                <span>GST (12%)</span>
                <span>${formatINR(gstAmount)}</span>
              </div>
              <div className="summary-line total">
                <span>${isPaid ? "Total Paid" : "Total Payable in Cash"}</span>
                <span>${formatINR(booking.total)}</span>
              </div>
            </div>
          </div>

          <div className="notify-actions no-print" style=${{ marginBottom: "10px" }}>
            <button type="button" className="btn btn-primary" onClick=${() => window.print()}>
              🖨️ Print / Save PDF
            </button>
            <a
              href=${getWhatsAppUrl(receiptText)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              💬 WhatsApp Receipt
            </a>
            <a
              href=${getEmailUrl(
                `SK Rooms Payment Receipt ${receiptNo} (${booking.bookingId})`,
                receiptText,
                booking.guestEmail || OWNER_EMAIL
              )}
              className="btn btn-outline"
            >
              ✉️ Email Receipt
            </a>
          </div>

          <button type="button" className="btn btn-outline no-print" style=${{ width: "100%" }} onClick=${onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  `;
}

function AdminDashboardModal({
  isOpen,
  bookings,
  notifications,
  reviews,
  users,
  onClose,
  onMarkPaid,
  onCancelBooking,
  onOpenReceipt,
  onSendNotification,
  onCheckReminders,
  onRefreshBackend
}) {
  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);

  const [smsProvider, setSmsProvider] = useState("none");
  const [smsEnabled, setSmsEnabled] = useState(false);
  const [smsApiKey, setSmsApiKey] = useState("");
  const [smsHasSavedKey, setSmsHasSavedKey] = useState(false);
  const [smsMaskedKey, setSmsMaskedKey] = useState("");
  const [smsSenderId, setSmsSenderId] = useState("SKROOM");
  const [smsAccountSid, setSmsAccountSid] = useState("");
  const [smsFromNumber, setSmsFromNumber] = useState("");
  const [smsWebhookUrl, setSmsWebhookUrl] = useState("");
  const [smsSaving, setSmsSaving] = useState(false);
  const [smsFeedback, setSmsFeedback] = useState("");
  const [testPhone, setTestPhone] = useState("+91 6281324877");
  const [testMessage, setTestMessage] = useState("SK Rooms Paderu test alert: Your SMS gateway is connected!");
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState("");

  const applySmsConfig = React.useCallback((cfg) => {
    if (!cfg) return;
    setSmsProvider(cfg.provider || "none");
    setSmsEnabled(Boolean(cfg.enabled));
    setSmsHasSavedKey(Boolean(cfg.hasApiKey));
    setSmsMaskedKey(cfg.maskedApiKey || "");
    setSmsSenderId(cfg.senderId || "SKROOM");
    setSmsAccountSid(cfg.accountSid || "");
    setSmsFromNumber(cfg.fromNumber || "");
    setSmsWebhookUrl(cfg.webhookUrl || "");
  }, []);

  const loadOverview = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/admin/overview");
      if (data && data.stats) {
        setOverview(data);
        if (data.smsConfig) applySmsConfig(data.smsConfig);
      }
    } catch {
      setOverview(null);
    } finally {
      setLoading(false);
    }
  }, [applySmsConfig]);

  useEffect(() => {
    if (isOpen) {
      loadOverview();
      apiRequest("/api/sms/config")
        .then((res) => {
          if (res && res.config) applySmsConfig(res.config);
        })
        .catch(() => {});
    }
  }, [isOpen, loadOverview, applySmsConfig, bookings.length, notifications.length]);

  const handleSaveSmsConfig = async (e, clearKey = false) => {
    if (e && e.preventDefault) e.preventDefault();
    setSmsSaving(true);
    setSmsFeedback("");
    try {
      const res = await apiRequest("/api/sms/config", {
        method: "POST",
        body: JSON.stringify({
          provider: smsProvider,
          enabled: smsEnabled && smsProvider !== "none",
          apiKey: smsApiKey.trim(),
          clearApiKey: clearKey,
          senderId: smsSenderId.trim() || "SKROOM",
          accountSid: smsAccountSid.trim(),
          fromNumber: smsFromNumber.trim(),
          webhookUrl: smsWebhookUrl.trim()
        })
      });
      if (res && res.config) {
        applySmsConfig(res.config);
        setSmsApiKey("");
        setSmsFeedback(
          clearKey
            ? "Saved API key cleared."
            : res.config.enabled
              ? `SMS API saved (${res.config.provider.toUpperCase()} enabled).`
              : "SMS settings saved in Local Log mode."
        );
      }
    } catch (err) {
      setSmsFeedback(err && err.message ? err.message : "Could not save SMS API settings.");
    } finally {
      setSmsSaving(false);
    }
  };

  const handleSendTestSms = async (e) => {
    e.preventDefault();
    setTestSending(true);
    setTestResult("");
    try {
      const res = await apiRequest("/api/sms/send", {
        method: "POST",
        body: JSON.stringify({
          phone: testPhone.trim(),
          message: testMessage.trim()
        })
      });
      if (res && res.smsDelivery) {
        setTestResult(`${res.smsDelivery.status}: ${res.smsDelivery.detail}`);
        loadOverview();
        onRefreshBackend && onRefreshBackend();
      }
    } catch (err) {
      setTestResult(err && err.message ? err.message : "Failed to dispatch SMS.");
    } finally {
      setTestSending(false);
    }
  };

  if (!isOpen) return null;

  const activeBookings = overview?.bookings || bookings;
  const activeUsers = overview?.users || users;
  const activeInquiries = overview?.inquiries || [];
  const activeNotifications = overview?.notifications || notifications;
  const activeReviews = overview?.reviews || reviews;

  const revenueTotal = overview?.stats?.revenueTotal ?? activeBookings.reduce((s, b) => s + Number(b.total || 0), 0);
  const paidTotal =
    overview?.stats?.paidTotal ??
    activeBookings
      .filter((b) => (b.paymentStatus || "Paid") === "Paid")
      .reduce((s, b) => s + Number(b.total || 0), 0);
  const pendingCashTotal = Math.max(0, revenueTotal - paidTotal);
  const avgRating =
    overview?.stats?.avgRating ??
    (activeReviews.length > 0
      ? (activeReviews.reduce((s, r) => s + Number(r.rating || 5), 0) / activeReviews.length).toFixed(1)
      : "5.0");

  return html`
    <div
      className="modal-backdrop open"
      aria-hidden="false"
      onClick=${(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="adminModalTitle">
        <div className="modal-header">
          <div>
            <span className="dash-eyebrow">Management Console</span>
            <h3 id="adminModalTitle">🛡️ SK Rooms Admin Dashboard</h3>
          </div>
          <div style=${{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              type="button"
              className="btn btn-outline dash-book-btn"
              onClick=${() => {
                loadOverview();
                onRefreshBackend && onRefreshBackend();
              }}
            >
              ${loading ? "Syncing..." : "↻ Refresh"}
            </button>
            <button type="button" className="close-btn" aria-label="Close Admin Dashboard" onClick=${onClose}>
              ✕
            </button>
          </div>
        </div>

        <div className="modal-body">
          <div className="admin-tabs">
            <button
              type="button"
              className=${`admin-tab-btn ${tab === "overview" ? "active" : ""}`}
              onClick=${() => setTab("overview")}
            >
              📊 Overview
            </button>
            <button
              type="button"
              className=${`admin-tab-btn ${tab === "bookings" ? "active" : ""}`}
              onClick=${() => setTab("bookings")}
            >
              🛏️ Bookings & Cash (${activeBookings.length})
            </button>
            <button
              type="button"
              className=${`admin-tab-btn ${tab === "notifications" ? "active" : ""}`}
              onClick=${() => setTab("notifications")}
            >
              🔔 Email/SMS Logs (${activeNotifications.length})
            </button>
            <button
              type="button"
              className=${`admin-tab-btn ${tab === "guests" ? "active" : ""}`}
              onClick=${() => setTab("guests")}
            >
              💬 Inquiries & Users (${activeInquiries.length + activeUsers.length})
            </button>
            <button
              type="button"
              className=${`admin-tab-btn ${tab === "reviews" ? "active" : ""}`}
              onClick=${() => setTab("reviews")}
            >
              ⭐ Reviews (${activeReviews.length})
            </button>
            <button
              type="button"
              className=${`admin-tab-btn ${tab === "sms_api" ? "active" : ""}`}
              onClick=${() => setTab("sms_api")}
            >
              📩 SMS API ${smsEnabled && smsProvider !== "none" ? "• Live" : ""}
            </button>
          </div>

          ${tab === "overview"
            ? html`
                <div className="admin-kpi-grid">
                  <div className="dash-kpi kpi-green">
                    <span>Total Revenue</span>
                    <strong>${formatINR(revenueTotal)}</strong>
                    <small>${activeBookings.length} booking(s)</small>
                  </div>
                  <div className="dash-kpi">
                    <span>Collected Online/Cash</span>
                    <strong>${formatINR(paidTotal)}</strong>
                    <small>Confirmed receipts</small>
                  </div>
                  <div className="dash-kpi kpi-gold">
                    <span>Cash Due at Desk</span>
                    <strong>${formatINR(pendingCashTotal)}</strong>
                    <small>Settle on check-in</small>
                  </div>
                  <div className="dash-kpi">
                    <span>Avg Guest Rating</span>
                    <strong>${avgRating} ★</strong>
                    <small>${activeReviews.length} reviews • ${activeUsers.length} users</small>
                  </div>
                </div>
                <div className="notify-actions">
                  <button type="button" className="btn btn-primary" onClick=${() => setTab("bookings")}>
                    Manage Bookings & Cash
                  </button>
                  <button type="button" className="btn btn-emerald" onClick=${onCheckReminders}>
                    ⏰ Send Today's Check-In Reminders
                  </button>
                </div>
              `
            : null}

          ${tab === "bookings"
            ? html`
                <div className="admin-table-list">
                  ${activeBookings.length === 0
                    ? html`<p className="dash-api-note">No bookings recorded yet.</p>`
                    : activeBookings.map(
                        (bk) => html`
                          <div key=${bk.bookingId} className="admin-row-card">
                            <div>
                              <strong style=${{ color: "#ffffff" }}>
                                ${bk.bookingId} • ${bk.roomName}
                              </strong>
                              <div className="receipt-sub">
                                ${bk.guestName} (${bk.guestPhone}) • ${bk.checkIn} to ${bk.checkOut}
                              </div>
                              <div className="receipt-sub">
                                ${formatINR(bk.total)} • ${bk.paymentMode} •{" "}
                                <span className=${`payment-status-pill ${(bk.paymentStatus || "Paid") === "Paid" ? "paid" : "pending"}`}>
                                  ${bk.paymentStatus || "Paid"}
                                </span>
                              </div>
                            </div>
                            <div className="notif-mini-actions">
                              <button type="button" className="notif-mini-link" onClick=${() => onOpenReceipt(bk)}>
                                🧾 Receipt
                              </button>
                              ${(bk.paymentStatus || "Paid") !== "Paid"
                                ? html`
                                    <button
                                      type="button"
                                      className="notif-mini-link"
                                      onClick=${async () => {
                                        await onMarkPaid(bk);
                                        loadOverview();
                                      }}
                                    >
                                      💵 Mark Paid
                                    </button>
                                  `
                                : null}
                              <button
                                type="button"
                                className="notif-mini-link"
                                onClick=${() => onSendNotification(bk, "checkin_reminder")}
                              >
                                ⏰ Reminder
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger-outline"
                                style=${{ padding: "4px 10px", fontSize: "0.74rem" }}
                                onClick=${async () => {
                                  await onCancelBooking(bk.bookingId);
                                  loadOverview();
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        `
                      )}
                </div>
              `
            : null}

          ${tab === "notifications"
            ? html`
                <div className="admin-table-list">
                  ${activeNotifications.length === 0
                    ? html`<p className="dash-api-note">No Email or SMS notifications logged yet.</p>`
                    : activeNotifications.map(
                        (notif) => html`
                          <div key=${notif.id} className="notif-card">
                            <div className="notif-card-head">
                              <span className=${`notif-type-badge type-${notif.type}`}>
                                ${NOTIFICATION_LABELS[notif.type] || notif.type}
                              </span>
                              <span className="dash-status open">${notif.bookingId}</span>
                            </div>
                            <span className="notif-card-title">${notif.subject}</span>
                            <p className="notif-card-msg">${notif.message}</p>
                            <div className="notif-mini-actions">
                              <a href=${getSmsUrl(notif.recipientPhone, notif.message)} className="notif-mini-link">
                                📱 SMS ${notif.recipientPhone}
                              </a>
                              <a
                                href=${getEmailUrl(notif.subject, notif.message, notif.recipientEmail || OWNER_EMAIL)}
                                className="notif-mini-link"
                              >
                                ✉️ Email
                              </a>
                            </div>
                          </div>
                        `
                      )}
                </div>
              `
            : null}

          ${tab === "guests"
            ? html`
                <div className="admin-table-list">
                  <div className="dash-board-head"><span>Customer Inquiries (${activeInquiries.length})</span></div>
                  ${activeInquiries.length === 0
                    ? html`<p className="dash-api-note">No inquiries yet.</p>`
                    : activeInquiries.map(
                        (inq) => html`
                          <div key=${inq.id} className="admin-row-card">
                            <div>
                              <strong style=${{ color: "#ffffff" }}>${inq.name} (${inq.phone})</strong>
                              <p className="notif-card-msg">${inq.message}</p>
                            </div>
                          </div>
                        `
                      )}
                  <div className="dash-board-head" style=${{ marginTop: "8px" }}>
                    <span>Registered Users (${activeUsers.length})</span>
                  </div>
                  ${activeUsers.length === 0
                    ? html`<p className="dash-api-note">No registered users yet.</p>`
                    : activeUsers.map(
                        (u) => html`
                          <div key=${u.id} className="admin-row-card">
                            <div>
                              <strong style=${{ color: "#ffffff" }}>${u.name}</strong>
                              <div className="receipt-sub">${u.phone} • ${u.email}</div>
                            </div>
                          </div>
                        `
                      )}
                </div>
              `
            : null}

          ${tab === "reviews"
            ? html`
                <div className="admin-table-list">
                  ${activeReviews.map(
                    (rev) => html`
                      <div key=${rev.id} className="admin-row-card">
                        <div>
                          <strong style=${{ color: "#ffffff" }}>
                            ${rev.guestName} • ${"★".repeat(Number(rev.rating || 5))}
                          </strong>
                          <div className="review-room-tag">${rev.roomName}</div>
                          <p className="notif-card-msg">${rev.comment}</p>
                        </div>
                      </div>
                    `
                  )}
                </div>
              `
            : null}

          ${tab === "sms_api"
            ? html`
                <div className="admin-list" style=${{ display: "grid", gap: "16px" }}>
                  <form className="admin-booking-card" onSubmit=${(e) => handleSaveSmsConfig(e, false)}>
                    <div className="admin-booking-top" style=${{ marginBottom: "10px" }}>
                      <div>
                        <strong>📩 Live SMS API Gateway</strong>
                        <small style=${{ display: "block", color: "#94a3b8" }}>
                          Automatically dispatches SMS on Booking Confirmation, Payment, Reminders & Cancellations.
                        </small>
                      </div>
                      <span className=${`notif-badge ${smsEnabled && smsProvider !== "none" ? "badge-emerald" : "badge-amber"}`}>
                        ${smsEnabled && smsProvider !== "none" ? `${smsProvider.toUpperCase()} LIVE` : "LOCAL LOG MODE"}
                      </span>
                    </div>

                    <div className="booking-grid" style=${{ marginBottom: "10px" }}>
                      <div className="field-group">
                        <label>SMS Provider</label>
                        <select
                          value=${smsProvider}
                          onChange=${(e) => {
                            const next = e.target.value;
                            setSmsProvider(next);
                            setSmsEnabled(next !== "none");
                          }}
                        >
                          <option value="none">Local SQLite Log + Device SMS</option>
                          <option value="fast2sms">Fast2SMS (India)</option>
                          <option value="twilio">Twilio SMS API</option>
                          <option value="webhook">Custom SMS Webhook (POST JSON)</option>
                        </select>
                      </div>
                      <div className="field-group">
                        <label>Sender ID / Tag</label>
                        <input
                          type="text"
                          value=${smsSenderId}
                          onChange=${(e) => setSmsSenderId(e.target.value)}
                          placeholder="SKROOM"
                        />
                      </div>
                    </div>

                    ${smsProvider === "twilio"
                      ? html`
                          <div className="booking-grid" style=${{ marginBottom: "10px" }}>
                            <div className="field-group">
                              <label>Twilio Account SID</label>
                              <input
                                type="text"
                                value=${smsAccountSid}
                                onChange=${(e) => setSmsAccountSid(e.target.value)}
                                placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                              />
                            </div>
                            <div className="field-group">
                              <label>Twilio From Number</label>
                              <input
                                type="text"
                                value=${smsFromNumber}
                                onChange=${(e) => setSmsFromNumber(e.target.value)}
                                placeholder="+15551234567"
                              />
                            </div>
                          </div>
                        `
                      : null}

                    ${smsProvider === "webhook"
                      ? html`
                          <div className="field-group" style=${{ marginBottom: "10px" }}>
                            <label>Webhook Endpoint URL</label>
                            <input
                              type="url"
                              value=${smsWebhookUrl}
                              onChange=${(e) => setSmsWebhookUrl(e.target.value)}
                              placeholder="https://your-sms-gateway.example.com/send"
                            />
                          </div>
                        `
                      : null}

                    ${smsProvider !== "none"
                      ? html`
                          <div className="field-group" style=${{ marginBottom: "10px" }}>
                            <label>
                              ${smsProvider === "twilio"
                                ? "Twilio Auth Token"
                                : smsProvider === "fast2sms"
                                  ? "Fast2SMS API Key"
                                  : "Bearer Token (Optional)"}
                              ${smsHasSavedKey ? ` (Saved: ${smsMaskedKey})` : ""}
                            </label>
                            <input
                              type="password"
                              value=${smsApiKey}
                              onChange=${(e) => setSmsApiKey(e.target.value)}
                              placeholder=${smsHasSavedKey ? "Leave blank to keep saved key" : "Paste your SMS API secret key"}
                            />
                          </div>
                        `
                      : null}

                    <label style=${{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", fontSize: "0.9rem", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked=${smsEnabled && smsProvider !== "none"}
                        disabled=${smsProvider === "none"}
                        onChange=${(e) => setSmsEnabled(e.target.checked)}
                      />
                      Enable automatic live SMS delivery on booking & payment events
                    </label>

                    ${smsFeedback ? html`<p className="api-feedback" style=${{ marginBottom: "10px" }}>${smsFeedback}</p>` : null}

                    <div className="notify-actions">
                      <button type="submit" className="btn btn-primary" disabled=${smsSaving}>
                        ${smsSaving ? "Saving..." : "💾 Save SMS API Config"}
                      </button>
                      ${smsHasSavedKey
                        ? html`
                            <button
                              type="button"
                              className="btn btn-outline"
                              disabled=${smsSaving}
                              onClick=${(e) => handleSaveSmsConfig(e, true)}
                            >
                              Clear Saved Key
                            </button>
                          `
                        : null}
                    </div>
                  </form>

                  <form className="admin-booking-card" onSubmit=${handleSendTestSms}>
                    <div className="admin-booking-top" style=${{ marginBottom: "10px" }}>
                      <div>
                        <strong>🚀 Send Instant / Test SMS</strong>
                        <small style=${{ display: "block", color: "#94a3b8" }}>
                          Uses POST /api/sms/send and records delivery status in Notification Logs.
                        </small>
                      </div>
                    </div>
                    <div className="field-group" style=${{ marginBottom: "10px" }}>
                      <label>Recipient Mobile Number</label>
                      <input
                        type="tel"
                        required
                        value=${testPhone}
                        onChange=${(e) => setTestPhone(e.target.value)}
                        placeholder="+91 6281324877"
                      />
                    </div>
                    <div className="field-group" style=${{ marginBottom: "10px" }}>
                      <label>SMS Message</label>
                      <textarea
                        rows="2"
                        required
                        value=${testMessage}
                        onChange=${(e) => setTestMessage(e.target.value)}
                      ></textarea>
                    </div>
                    ${testResult ? html`<p className="api-feedback" style=${{ marginBottom: "10px" }}>${testResult}</p>` : null}
                    <button type="submit" className="btn btn-emerald" disabled=${testSending}>
                      ${testSending ? "Sending SMS..." : "📤 Send SMS Now"}
                    </button>
                  </form>
                </div>
              `
            : null}
        </div>
      </div>
    </div>
  `;
}

function AuthModal({ isOpen, users, onClose, onRegisterUser, onLoginUser }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) setError("");
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "register") {
      const phoneClean = phone.replace(/\D/g, "");
      if (phoneClean.length < 10) {
        setError("Please enter a valid 10-digit mobile number.");
        return;
      }
      if (password.length < 4) {
        setError("Password must be at least 4 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      const normalizedEmail = email.trim().toLowerCase();

      try {
        const apiRes = await apiRequest("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            email: normalizedEmail,
            password
          })
        });
        if (apiRes && apiRes.user) {
          onRegisterUser(apiRes.user);
          setName("");
          setPhone("");
          setEmail("");
          setPassword("");
          setConfirmPassword("");
          return;
        }
      } catch (err) {
        if (err.status && err.status >= 400 && err.status < 500) {
          setError(err.message);
          return;
        }
      }

      const exists = users.some(
        (u) => u.email.toLowerCase() === normalizedEmail || u.phone === phone.trim()
      );
      if (exists) {
        setError("An account with this email or mobile number already exists. Please login.");
        return;
      }

      onRegisterUser({
        id: `USR-${Date.now()}`,
        name: name.trim(),
        phone: phone.trim(),
        email: normalizedEmail,
        password
      });
      setName("");
      setPhone("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      return;
    }

    const identifier = email.trim().toLowerCase();
    try {
      const apiRes = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier: email.trim(), password })
      });
      if (apiRes && apiRes.user) {
        onLoginUser(apiRes.user);
        setEmail("");
        setPassword("");
        return;
      }
    } catch (err) {
      if (!err.message.includes("Failed to fetch")) {
        setError(err.message);
        return;
      }
    }

    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === identifier || u.phone === email.trim()) &&
        u.password === password
    );
    if (!matched) {
      setError("Invalid email/mobile or password. Please register if you are a new user.");
      return;
    }

    onLoginUser(matched);
    setEmail("");
    setPassword("");
  };

  return html`
    <div
      className="modal-backdrop open"
      aria-hidden="false"
      onClick=${(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="authModalTitle">
        <div className="modal-header">
          <h3 id="authModalTitle">${mode === "login" ? "Guest Login" : "Guest Registration"}</h3>
          <button type="button" className="close-btn" aria-label="Close" onClick=${onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="auth-tabs">
            <button
              type="button"
              className=${`tab-btn ${mode === "login" ? "active" : ""}`}
              onClick=${() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className=${`tab-btn ${mode === "register" ? "active" : ""}`}
              onClick=${() => setMode("register")}
            >
              Register
            </button>
          </div>

          <form className="quick-form" onSubmit=${handleSubmit}>
            ${mode === "register"
              ? html`
                  <div className="form-row-2">
                    <div className="field">
                      <label htmlFor="authName">Full Name</label>
                      <input
                        type="text"
                        id="authName"
                        placeholder="Your full name"
                        required
                        value=${name}
                        onChange=${(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="authPhone">Mobile Number</label>
                      <input
                        type="tel"
                        id="authPhone"
                        placeholder="10-digit number"
                        required
                        value=${phone}
                        onChange=${(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>
                `
              : null}

            <div className="field">
              <label htmlFor="authEmail">
                ${mode === "login" ? "Email or Mobile Number" : "Email Address"}
              </label>
              <input
                type=${mode === "login" ? "text" : "email"}
                id="authEmail"
                placeholder=${mode === "login" ? "Enter email or mobile number" : "you@example.com"}
                required
                value=${email}
                onChange=${(e) => setEmail(e.target.value)}
              />
            </div>

            <div className=${mode === "register" ? "form-row-2" : ""}>
              <div className="field">
                <label htmlFor="authPassword">Password</label>
                <input
                  type="password"
                  id="authPassword"
                  placeholder="Enter password"
                  required
                  value=${password}
                  onChange=${(e) => setPassword(e.target.value)}
                />
              </div>
              ${mode === "register"
                ? html`
                    <div className="field">
                      <label htmlFor="authConfirm">Confirm Password</label>
                      <input
                        type="password"
                        id="authConfirm"
                        placeholder="Re-enter password"
                        required
                        value=${confirmPassword}
                        onChange=${(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  `
                : null}
            </div>

            <p className="form-error">${error}</p>

            <button type="submit" className="btn btn-accent" style=${{ width: "100%" }}>
              ${mode === "login" ? "Login to SK Rooms" : "Create Account & Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
}

function buildOfflineChatReply(rawMessage, bookings, currentUser) {
  const q = String(rawMessage || "").trim().toLowerCase();
  const bookedIds = new Set((bookings || []).map((b) => b.roomId));
  const availableRooms = ROOMS.filter((r) => !bookedIds.has(r.id));
  const acRooms = ROOMS.filter((r) => r.category === "ac");
  const nonAcRooms = ROOMS.filter((r) => r.category === "non-ac");

  if (/^(hi|hello|hey|namaste|hii+|good\s*(morning|afternoon|evening))\b/.test(q)) {
    return {
      reply: `${currentUser ? `Hello ${currentUser.name}! ` : "Hello! "}Welcome to SK Rooms in Paderu, ASR District. ${availableRooms.length}/${ROOMS.length} rooms are open right now. Ask me about AC/Non-AC rooms, tariffs, ASR spots, or booking!`,
      action: null,
      quickReplies: ["AC Rooms", "Non-AC Budget", "ASR Location", "Contact Owner"]
    };
  }
  if (/(non[\s-]*ac|budget|cheap|low price|799|104|106|108|205)/.test(q)) {
    const freeNonAc = nonAcRooms.find((r) => !bookedIds.has(r.id)) || nonAcRooms[0];
    return {
      reply: `Non-AC Rooms start at ₹799/night with ceiling fan, ventilation & Wi-Fi:\n${nonAcRooms
        .map((r) => `• Room ${r.roomNumber} (${r.name}): ₹${r.pricePerNight}/night`)
        .join("\n")}`,
      action: { type: "filter", value: "non-ac", label: "Explore Non-AC Rooms", roomId: freeNonAc.id },
      quickReplies: ["Book Budget ₹799", "AC Rooms", "Facilities"]
    };
  }
  if (/(\bac\b|air\s*condition|deluxe|suite|lounge|101|202|204|301)/.test(q)) {
    const freeAc = acRooms.find((r) => !bookedIds.has(r.id)) || acRooms[0];
    return {
      reply: `AC Rooms feature inverter cooling & hot water starting at ₹1,499/night:\n${acRooms
        .map((r) => `• Room ${r.roomNumber} (${r.name}): ₹${r.pricePerNight}/night`)
        .join("\n")}`,
      action: { type: "filter", value: "ac", label: "Explore AC Rooms", roomId: freeAc.id },
      quickReplies: ["Book Standard AC", "Family Rooms", "Check Prices"]
    };
  }
  if (/(family|3\s*guest|4\s*guest|three|four|group|big room)/.test(q)) {
    return {
      reply: "Top picks for 3–4 guests or families:\n• Room 205 Family Non-AC Twin — ₹1,499/night\n• Room 202 Deluxe AC Double — ₹2,199/night\n• Room 301 Executive AC Suite — ₹2,999/night",
      action: { type: "book", roomId: "ac-suite", label: "Book Family Suite (301)" },
      quickReplies: ["Non-AC Budget", "Check Prices", "Facilities"]
    };
  }
  if (/(where|location|address|map|asr|paderu|araku|lambasing|vanajangi|borra|chaparai|distance)/.test(q)) {
    return {
      reply: "Located at Main Bazaar Road, Paderu (ASR District HQ). Nearby: Vanajangi (12 km), Lambasinghi (38 km), Araku Valley (42 km), Chaparai (52 km), Borra Caves (58 km).",
      action: { type: "scroll", target: "#location", label: "View ASR District Map" },
      quickReplies: ["AC Rooms", "Non-AC Budget", "Contact Owner"]
    };
  }
  if (/(contact|phone|call|number|whatsapp|email|owner|help|support)/.test(q)) {
    return {
      reply: "Reach SK Rooms directly:\n• Phone / WhatsApp: +91 6281324877\n• Email: thangulasiva84@gmail.com",
      action: { type: "whatsapp", label: "Chat on WhatsApp" },
      quickReplies: ["AC Rooms", "Non-AC Budget", "ASR Location"]
    };
  }
  const suggested = availableRooms[0] || ROOMS[0];
  return {
    reply: `${availableRooms.length}/${ROOMS.length} rooms are ready in Paderu, ASR District (₹799 – ₹2,999/night). Ask about AC rooms, Non-AC rooms, family stays, or nearby places!`,
    action: { type: "book", roomId: suggested.id, label: `Book ${suggested.name}` },
    quickReplies: ["AC Rooms", "Non-AC Budget", "Family Rooms", "ASR Location"]
  };
}

function sanitizeSpeechText(text) {
  return String(text || "")
    .replace(/₹\s*(\d[\d,]*)/g, "$1 rupees")
    .replace(/[•|]/g, ", ")
    .replace(/\[Available\]/g, "Available")
    .replace(/\[Booked\]/g, "Booked")
    .replace(/\n+/g, ". ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function ChatWidget({
  isOpen,
  onToggle,
  onClose,
  currentUser,
  bookings,
  onFilterAndScroll,
  onOpenBooking,
  onOpenBookings
}) {
  const initialGreeting = useMemo(
    () => ({
      id: "bot-welcome",
      sender: "bot",
      text: `Namaste${currentUser ? ` ${currentUser.name}` : ""}! I'm the SK Rooms Assistant. Tap the mic to speak or ask me about AC & Non-AC rooms, tariffs, or quick booking!`,
      quickReplies: ["AC Rooms", "Non-AC Budget", "Family Rooms", "ASR Location", "Contact Owner"],
      action: null,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }),
    []
  );

  const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;
  const SpeechRecApi =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition || null
      : null;

  const [messages, setMessages] = useState([initialGreeting]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingId, setSpeakingId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const messagesEndRef = React.useRef(null);
  const recognitionRef = React.useRef(null);
  const sendMessageRef = React.useRef(null);

  const stopSpeaking = React.useCallback(() => {
    if (ttsSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore TTS cancel errors
      }
    }
    setSpeakingId(null);
  }, [ttsSupported]);

  const speakMessage = React.useCallback(
    (msgId, text) => {
      if (!ttsSupported || !text) return;
      stopSpeaking();
      try {
        const clean = sanitizeSpeechText(text);
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = "en-IN";
        utterance.rate = 1;
        utterance.pitch = 1;

        const voices = window.speechSynthesis.getVoices();
        const preferredVoice =
          voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en-in")) ||
          voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        utterance.onstart = () => setSpeakingId(msgId);
        utterance.onend = () => setSpeakingId((cur) => (cur === msgId ? null : cur));
        utterance.onerror = () => setSpeakingId((cur) => (cur === msgId ? null : cur));

        setSpeakingId(msgId);
        window.speechSynthesis.speak(utterance);
      } catch {
        setSpeakingId(null);
      }
    },
    [ttsSupported, stopSpeaking]
  );

  const stopListening = React.useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setVoiceNote("");
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopSpeaking();
      stopListening();
    }
  }, [isOpen, stopSpeaking, stopListening]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopSpeaking, stopListening]);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, sending]);

  const handleAction = (action) => {
    if (!action) return;
    if (action.type === "filter") {
      onFilterAndScroll(action.value);
      if (window.innerWidth <= 768) onClose();
    } else if (action.type === "book" && action.roomId) {
      onOpenBooking(action.roomId);
    } else if (action.type === "bookings") {
      onOpenBookings();
    } else if (action.type === "scroll" && action.target) {
      const el = document.querySelector(action.target);
      if (el) el.scrollIntoView({ behavior: "smooth" });
      if (window.innerWidth <= 768) onClose();
    } else if (action.type === "whatsapp") {
      window.open(getWhatsAppUrl("Hello SK Rooms, I have a question about booking a room."), "_blank", "noopener,noreferrer");
    }
  };

  const sendMessage = async (textOverride, forceSpeak = false) => {
    const trimmed = String(textOverride ?? input).trim();
    if (!trimmed || sending) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      time: nowTime
    };

    setMessages((prev) => [...prev, userMsg]);
    if (textOverride === undefined) setInput("");

    if (trimmed.toLowerCase() === "my bookings") {
      const replyId = `bot-${Date.now()}`;
      const replyText =
        bookings.length > 0
          ? `You have ${bookings.length} booking(s). Latest: ${bookings[0].bookingId} (${bookings[0].roomName}).`
          : "You don't have any active bookings yet. Would you like to browse AC or Non-AC rooms?";
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          sender: "bot",
          text: replyText,
          action:
            bookings.length > 0
              ? { type: "bookings", label: "Open My Bookings" }
              : { type: "filter", value: "all", label: "Browse All Rooms" },
          quickReplies: ["AC Rooms", "Non-AC Budget", "ASR Location"],
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
      if (autoSpeak || forceSpeak) speakMessage(replyId, replyText);
      return;
    }

    if (trimmed.toLowerCase() === "book budget ₹799") {
      onOpenBooking("nonac-budget");
      return;
    }
    if (trimmed.toLowerCase() === "book standard ac") {
      onOpenBooking("ac-standard");
      return;
    }
    if (trimmed.toLowerCase() === "book executive suite" || trimmed.toLowerCase() === "book room 301 (ac)") {
      onOpenBooking("ac-suite");
      return;
    }
    if (trimmed.toLowerCase() === "book room 205 (non-ac)") {
      onOpenBooking("nonac-family");
      return;
    }

    setSending(true);
    let botData = null;

    try {
      const apiRes = await apiRequest("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          message: trimmed,
          userName: currentUser ? currentUser.name : ""
        })
      });
      if (apiRes && apiRes.reply) {
        botData = apiRes;
      }
    } catch {
      // Fallback to local helper when offline
    }

    if (!botData) {
      botData = buildOfflineChatReply(trimmed, bookings, currentUser);
    }

    const botMsgId = `bot-${Date.now()}`;
    setSending(false);
    setMessages((prev) => [
      ...prev,
      {
        id: botMsgId,
        sender: "bot",
        text: botData.reply,
        action: botData.action || null,
        quickReplies: Array.isArray(botData.quickReplies) ? botData.quickReplies : [],
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);
    if (autoSpeak || forceSpeak) {
      speakMessage(botMsgId, botData.reply);
    }
  };

  sendMessageRef.current = sendMessage;

  const handleToggleMic = () => {
    if (!SpeechRecApi) {
      setVoiceNote("Voice input works best in Chrome / Edge / Android Chrome.");
      return;
    }
    if (isListening) {
      stopListening();
      return;
    }

    stopSpeaking();
    setVoiceNote("Listening... speak now");

    try {
      const recognition = new SpeechRecApi();
      recognition.lang = "en-IN";
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      let latestFinal = "";

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceNote("🎙️ Listening... say your question");
      };

      recognition.onresult = (event) => {
        let interim = "";
        let finalChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalChunk += transcript;
          } else {
            interim += transcript;
          }
        }
        if (finalChunk) {
          latestFinal = `${latestFinal} ${finalChunk}`.trim();
          setInput(latestFinal);
        } else if (interim) {
          setInput(`${latestFinal} ${interim}`.trim());
        }
      };

      recognition.onerror = (event) => {
        const msg =
          event.error === "not-allowed"
            ? "Microphone permission denied. Please allow mic access."
            : event.error === "no-speech"
            ? "No speech heard. Tap mic and try again."
            : "Could not capture voice. Try again.";
        setVoiceNote(msg);
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
        if (latestFinal.trim() && sendMessageRef.current) {
          setVoiceNote("");
          setInput("");
          sendMessageRef.current(latestFinal.trim(), true);
        } else {
          setTimeout(() => setVoiceNote(""), 2500);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNote("Unable to start voice recognition.");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleReset = () => {
    stopSpeaking();
    stopListening();
    setMessages([initialGreeting]);
  };

  return html`
    <div className="chatbot-root">
      ${isOpen
        ? html`
            <section className="chatbot-panel" role="dialog" aria-label="SK Rooms Chat Assistant">
              <div className="chatbot-header">
                <div className="chatbot-title-wrap">
                  <div className="chatbot-avatar">🤖</div>
                  <div>
                    <strong>SK Rooms Assistant</strong>
                    <span className="chatbot-status">
                      <em className="chatbot-online-dot"></em>
                      Voice & Text • AC / Non-AC Help
                    </span>
                  </div>
                </div>
                <div className="chatbot-head-actions">
                  ${ttsSupported
                    ? html`
                        <button
                          type="button"
                          className=${`chatbot-icon-btn ${autoSpeak ? "active" : ""}`}
                          onClick=${() => {
                            if (autoSpeak) stopSpeaking();
                            setAutoSpeak((prev) => !prev);
                          }}
                          title=${autoSpeak ? "Mute auto voice replies" : "Enable auto voice replies"}
                          aria-label=${autoSpeak ? "Mute voice replies" : "Unmute voice replies"}
                        >
                          ${autoSpeak ? "🔊" : "🔇"}
                        </button>
                      `
                    : null}
                  <button type="button" className="chatbot-icon-btn" onClick=${handleReset} title="Reset chat">
                    ↺
                  </button>
                  <button type="button" className="chatbot-icon-btn" onClick=${onClose} aria-label="Close chat">
                    ✕
                  </button>
                </div>
              </div>

              ${voiceNote
                ? html`
                    <div className=${`chatbot-voice-banner ${isListening ? "listening" : ""}`}>
                      <span>${voiceNote}</span>
                      ${isListening
                        ? html`
                            <button type="button" className="chatbot-stop-voice" onClick=${stopListening}>
                              Stop
                            </button>
                          `
                        : null}
                    </div>
                  `
                : null}

              <div className="chatbot-messages">
                ${messages.map(
                  (msg) => html`
                    <div key=${msg.id} className=${`chat-msg ${msg.sender === "user" ? "chat-msg-user" : "chat-msg-bot"}`}>
                      <div className="chat-bubble">
                        <p className="chat-text">${msg.text}</p>
                        ${msg.action
                          ? html`
                              <button
                                type="button"
                                className="chat-action-btn"
                                onClick=${() => handleAction(msg.action)}
                              >
                                ${msg.action.label} →
                              </button>
                            `
                          : null}
                        <div className="chat-msg-meta">
                          <span className="chat-time">${msg.time}</span>
                          ${msg.sender === "bot" && ttsSupported
                            ? html`
                                <button
                                  type="button"
                                  className=${`chat-speak-btn ${speakingId === msg.id ? "speaking" : ""}`}
                                  onClick=${() => {
                                    if (speakingId === msg.id) {
                                      stopSpeaking();
                                    } else {
                                      speakMessage(msg.id, msg.text);
                                    }
                                  }}
                                >
                                  ${speakingId === msg.id ? "⏹ Stop" : "🔊 Listen"}
                                </button>
                              `
                            : null}
                        </div>
                      </div>
                      ${msg.sender === "bot" && msg.quickReplies && msg.quickReplies.length > 0
                        ? html`
                            <div className="chat-chips">
                              ${msg.quickReplies.map(
                                (chip) => html`
                                  <button
                                    key=${chip}
                                    type="button"
                                    className="chat-chip"
                                    onClick=${() => sendMessage(chip)}
                                  >
                                    ${chip}
                                  </button>
                                `
                              )}
                            </div>
                          `
                        : null}
                    </div>
                  `
                )}
                ${sending
                  ? html`
                      <div className="chat-msg chat-msg-bot">
                        <div className="chat-bubble chat-typing">SK Assistant is typing...</div>
                      </div>
                    `
                  : null}
                <div ref=${messagesEndRef}></div>
              </div>

              <form className="chatbot-input-row" onSubmit=${handleSubmit}>
                <button
                  type="button"
                  className=${`chatbot-mic-btn ${isListening ? "listening" : ""}`}
                  onClick=${handleToggleMic}
                  title=${isListening ? "Stop voice input" : "Speak your question (Speech-to-Text)"}
                  aria-label=${isListening ? "Stop listening" : "Start voice input"}
                >
                  ${isListening ? "🎙️" : "🎤"}
                </button>
                <input
                  type="text"
                  placeholder=${isListening ? "Listening... speak now" : "Type or tap 🎤 to speak..."}
                  value=${input}
                  onChange=${(e) => setInput(e.target.value)}
                  aria-label="Type your message"
                />
                <button type="submit" className="chatbot-send-btn" disabled=${sending || !input.trim()}>
                  Send
                </button>
              </form>
            </section>
          `
        : null}

      <button
        type="button"
        className="chatbot-fab"
        onClick=${onToggle}
        aria-label=${isOpen ? "Close chat assistant" : "Open chat assistant"}
      >
        <span>${isOpen ? "✕" : "💬"}</span>
        <strong>${isOpen ? "Close" : "Chat Help"}</strong>
      </button>
    </div>
  `;
}

function App() {
  const today = useMemo(() => new Date(), []);
  const defaultCheckIn = useMemo(() => formatDateInput(today), [today]);
  const defaultCheckOut = useMemo(() => {
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    return formatDateInput(tomorrow);
  }, [today]);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [minGuests, setMinGuests] = useState(1);
  const [maxPrice, setMaxPrice] = useState(0);
  const [sort, setSort] = useState("default");
  const [bookings, setBookings] = useState(loadBookings);
  const [users, setUsers] = useState(loadUsers);
  const [currentUser, setCurrentUser] = useState(loadCurrentUser);
  const [notifications, setNotifications] = useState(loadNotifications);
  const [reviews, setReviews] = useState(loadReviews);
  const [availCheckIn, setAvailCheckIn] = useState(defaultCheckIn);
  const [availCheckOut, setAvailCheckOut] = useState(defaultCheckOut);
  const [unavailableRoomIds, setUnavailableRoomIds] = useState(null);
  const [availabilityLabel, setAvailabilityLabel] = useState("");
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [detailsRoomId, setDetailsRoomId] = useState(null);
  const [bookingRoomId, setBookingRoomId] = useState(null);
  const [receiptBooking, setReceiptBooking] = useState(null);
  const [bookingsModalOpen, setBookingsModalOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [apiBase, setApiBase] = useState(getApiBase);
  const [lanUrls, setLanUrls] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  const selectRoomPage = React.useCallback((nextCategory) => {
    const clean = nextCategory === "ac" || nextCategory === "non-ac" ? nextCategory : "all";
    setFilter(clean);
    if (clean === "ac") {
      window.history.replaceState(null, "", "#/ac-rooms");
    } else if (clean === "non-ac") {
      window.history.replaceState(null, "", "#/non-ac-rooms");
    } else {
      window.history.replaceState(null, "", "#home");
    }
  }, []);

  useEffect(() => {
    if (window.location.hash === "#/ac-rooms") setFilter("ac");
    if (window.location.hash === "#/non-ac-rooms") setFilter("non-ac");
  }, []);

  const syncWithBackend = React.useCallback(async (showFeedback = false) => {
    try {
      const [healthData, bookingsData, reminderData, notifData, reviewsData] = await Promise.all([
        apiRequest("/api/health").catch(() => null),
        apiRequest("/api/bookings"),
        apiRequest("/api/notifications/check-reminders", { method: "POST" }).catch(() => null),
        apiRequest("/api/notifications").catch(() => null),
        apiRequest("/api/reviews").catch(() => null)
      ]);
      setBackendOnline(true);
      if (healthData && Array.isArray(healthData.lanUrls)) {
        setLanUrls(healthData.lanUrls);
      }
      if (bookingsData && Array.isArray(bookingsData.bookings)) {
        setBookings(bookingsData.bookings);
      }
      if (notifData && Array.isArray(notifData.notifications)) {
        setNotifications(notifData.notifications);
      }
      if (reviewsData && Array.isArray(reviewsData.reviews) && reviewsData.reviews.length > 0) {
        setReviews(reviewsData.reviews);
      }
      if (reminderData && reminderData.sentCount > 0) {
        setToastMessage(`Sent ${reminderData.sentCount} check-in reminder notification(s).`);
      } else if (showFeedback) {
        setToastMessage(`Connected to API: ${getApiBase() || window.location.origin}`);
      }
      return true;
    } catch {
      setBackendOnline(false);
      if (showFeedback) {
        setToastMessage("Could not reach API URL. Check server or Wi-Fi IP.");
      }
      return false;
    }
  }, []);

  useEffect(() => {
    syncWithBackend(false);
  }, [syncWithBackend]);

  const handleSaveApiBase = async (nextUrl) => {
    const resolved = saveCustomApiBase(nextUrl);
    setApiBase(resolved);
    await syncWithBackend(true);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // Ignore storage errors
    }
  }, [users]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setDetailsRoomId(null);
        setBookingRoomId(null);
        setReceiptBooking(null);
        setBookingsModalOpen(false);
        setDashboardOpen(false);
        setAdminModalOpen(false);
        setAuthModalOpen(false);
        setChatOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = ROOMS.filter((room) => {
      const matchesCategory = filter === "all" || room.category === filter;
      const matchesGuests = room.maxGuests >= minGuests;
      const matchesPrice = maxPrice === 0 || room.pricePerNight <= maxPrice;
      const matchesSearch =
        !query ||
        room.name.toLowerCase().includes(query) ||
        room.categoryLabel.toLowerCase().includes(query) ||
        room.bedType.toLowerCase().includes(query) ||
        room.roomNumber.includes(query) ||
        room.amenities.some((item) => item.toLowerCase().includes(query)) ||
        (room.specialFeatures || []).some((feat) => feat.toLowerCase().includes(query));
      return matchesCategory && matchesGuests && matchesPrice && matchesSearch;
    });

    if (sort === "price-asc") {
      list.sort((a, b) => a.pricePerNight - b.pricePerNight);
    } else if (sort === "price-desc") {
      list.sort((a, b) => b.pricePerNight - a.pricePerNight);
    } else if (sort === "capacity-desc") {
      list.sort((a, b) => b.maxGuests - a.maxGuests);
    }
    return list;
  }, [filter, search, minGuests, maxPrice, sort]);

  const detailsRoom = useMemo(
    () => ROOMS.find((r) => r.id === detailsRoomId) || null,
    [detailsRoomId]
  );

  const bookingRoom = useMemo(
    () => ROOMS.find((r) => r.id === bookingRoomId) || null,
    [bookingRoomId]
  );

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
    } catch {
      // Ignore storage errors
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage errors
    }
  }, [reviews]);

  const appendNotificationLocally = (type, booking) => {
    const { subject, message } = buildNotificationContent(type, booking);
    const localNotif = {
      id: `NTF-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      bookingId: booking.bookingId,
      type,
      channel: booking.guestEmail ? "email_sms" : "sms",
      recipientName: booking.guestName || "Guest",
      recipientPhone: booking.guestPhone || "",
      recipientEmail: booking.guestEmail || "",
      subject,
      message,
      status: "Sent",
      createdAt: new Date().toISOString()
    };
    setNotifications((prev) => [localNotif, ...prev].slice(0, 60));
    return localNotif;
  };

  const handleConfirmBooking = (newBooking, serverNotifications) => {
    setBookings((prev) => [newBooking, ...prev]);
    if (Array.isArray(serverNotifications) && serverNotifications.length > 0) {
      setNotifications((prev) => [...serverNotifications, ...prev].slice(0, 60));
    } else {
      appendNotificationLocally("booking_confirmation", newBooking);
      if (!String(newBooking.paymentMode || "").toLowerCase().includes("desk")) {
        appendNotificationLocally("payment_confirmation", newBooking);
      }
    }
    setToastMessage(`Booking confirmed! Email & SMS queued for ${newBooking.bookingId}.`);
  };

  const handleCancelBooking = async (targetId) => {
    const targetBooking = bookings.find((item) => item.bookingId === targetId);
    let cancelNotif = null;
    try {
      const apiRes = await apiRequest(`/api/bookings/${encodeURIComponent(targetId)}`, { method: "DELETE" });
      if (apiRes && apiRes.notification) {
        cancelNotif = apiRes.notification;
      }
    } catch {
      // Fallback to local state when running offline/file://
    }

    if (cancelNotif) {
      setNotifications((prev) => [cancelNotif, ...prev].slice(0, 60));
    } else if (targetBooking) {
      cancelNotif = appendNotificationLocally("booking_cancellation", targetBooking);
    }

    if (targetBooking) {
      const { subject, message } = buildNotificationContent("booking_cancellation", targetBooking);
      sendBackgroundEmail({
        _subject: subject,
        bookingId: targetBooking.bookingId,
        status: "Cancelled",
        guestName: targetBooking.guestName,
        phone: targetBooking.guestPhone,
        email: targetBooking.guestEmail || "Not provided",
        message
      });
    }

    setBookings((prev) => prev.filter((item) => item.bookingId !== targetId));
    setToastMessage(`Booking ${targetId} cancelled. Cancellation Email & SMS sent.`);
  };

  const handleSendNotification = async (booking, type) => {
    if (!booking) return;
    let savedNotif = null;
    try {
      const res = await apiRequest("/api/notifications/send", {
        method: "POST",
        body: JSON.stringify({ bookingId: booking.bookingId, type, channel: "email_sms" })
      });
      if (res && res.notification) {
        savedNotif = res.notification;
      }
    } catch {
      // Fallback to local recording when offline
    }

    if (savedNotif) {
      setNotifications((prev) => [savedNotif, ...prev].slice(0, 60));
    } else {
      savedNotif = appendNotificationLocally(type, booking);
    }

    sendBackgroundEmail({
      _subject: savedNotif.subject,
      bookingId: booking.bookingId,
      notificationType: NOTIFICATION_LABELS[type] || type,
      guestName: booking.guestName,
      phone: booking.guestPhone,
      email: booking.guestEmail || "Not provided",
      message: savedNotif.message
    });

    setToastMessage(`${NOTIFICATION_LABELS[type] || "Notification"} Email & SMS logged for ${booking.bookingId}.`);
  };

  const handleCheckReminders = async () => {
    let sentList = [];
    try {
      const res = await apiRequest("/api/notifications/check-reminders", { method: "POST" });
      if (res && Array.isArray(res.notifications)) {
        sentList = res.notifications;
      }
      const listRes = await apiRequest("/api/notifications").catch(() => null);
      if (listRes && Array.isArray(listRes.notifications)) {
        setNotifications(listRes.notifications);
      }
    } catch {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const validDates = new Set([defaultCheckIn, formatDateInput(tomorrow)]);
      const due = bookings.filter((b) => validDates.has(b.checkIn));
      for (const b of due) {
        const exists = notifications.some(
          (n) => n.bookingId === b.bookingId && n.type === "checkin_reminder"
        );
        if (!exists) {
          sentList.push(appendNotificationLocally("checkin_reminder", b));
        }
      }
    }
    setToastMessage(
      sentList.length > 0
        ? `Sent ${sentList.length} check-in reminder(s).`
        : "All today/tomorrow check-in reminders are already up to date."
    );
  };

  const handleMarkBookingPaid = async (targetBooking) => {
    if (!targetBooking) return;
    let updated = null;
    let payNotif = null;
    try {
      const res = await apiRequest(`/api/bookings/${encodeURIComponent(targetBooking.bookingId)}/pay`, {
        method: "POST",
        body: JSON.stringify({ paymentMode: targetBooking.paymentMode || "Cash Payment" })
      });
      if (res && res.booking) {
        updated = res.booking;
      }
      if (res && res.notification) {
        payNotif = res.notification;
      }
    } catch {
      // Offline fallback
    }

    if (!updated) {
      updated = {
        ...targetBooking,
        paymentStatus: "Paid",
        paymentRef: `PAID-${Date.now().toString().slice(-6)}`,
        receiptNo:
          targetBooking.receiptNo || `RCPT-${String(targetBooking.bookingId).replace(/^SKR-/, "")}`
      };
    }

    setBookings((prev) =>
      prev.map((b) => (b.bookingId === updated.bookingId ? updated : b))
    );
    if (payNotif) {
      setNotifications((prev) => [payNotif, ...prev].slice(0, 60));
    } else {
      appendNotificationLocally("payment_confirmation", updated);
    }
    setToastMessage(`Payment confirmed & receipt ready for ${updated.bookingId}!`);
  };

  const handleCheckAvailability = async () => {
    if (!availCheckIn || !availCheckOut || calculateNights(availCheckIn, availCheckOut) <= 0) {
      setToastMessage("Please select a check-out date after check-in date.");
      return;
    }
    setCheckingAvailability(true);
    let busyIds = null;
    try {
      const res = await apiRequest(
        `/api/availability?checkIn=${encodeURIComponent(availCheckIn)}&checkOut=${encodeURIComponent(availCheckOut)}&guests=${minGuests}`
      );
      if (res && Array.isArray(res.unavailableRoomIds)) {
        busyIds = new Set(res.unavailableRoomIds);
      }
    } catch {
      busyIds = new Set(
        bookings
          .filter((b) => b.checkIn < availCheckOut && b.checkOut > availCheckIn)
          .map((b) => b.roomId)
      );
    }
    setCheckingAvailability(false);
    setUnavailableRoomIds(busyIds);
    const freeCount = ROOMS.filter((r) => r.maxGuests >= minGuests && !busyIds.has(r.id)).length;
    setAvailabilityLabel(
      `${freeCount} room(s) available for ${availCheckIn} to ${availCheckOut} (${minGuests}+ guests)`
    );
  };

  const handleResetAvailability = () => {
    setUnavailableRoomIds(null);
    setAvailabilityLabel("");
    setAvailCheckIn(defaultCheckIn);
    setAvailCheckOut(defaultCheckOut);
    setMinGuests(1);
  };

  const handleAddReview = async (payload) => {
    let savedReview = null;
    try {
      const res = await apiRequest("/api/reviews", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      if (res && res.review) {
        savedReview = res.review;
      }
    } catch {
      // Offline fallback
    }
    if (!savedReview) {
      const room = ROOMS.find((r) => r.id === payload.roomId);
      savedReview = {
        id: `REV-${Date.now()}`,
        guestName: payload.guestName,
        roomId: room ? room.id : "",
        roomName: room ? `${room.name} (Room ${room.roomNumber})` : "SK Rooms Stay",
        category: room ? room.category : "all",
        rating: payload.rating,
        comment: payload.comment,
        createdAt: new Date().toISOString()
      };
    }
    setReviews((prev) => [savedReview, ...prev]);
    setToastMessage(`Thank you ${savedReview.guestName}! Review published.`);
    return true;
  };

  const handleRegisterUser = (newUser) => {
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    setAuthModalOpen(false);
    setToastMessage(`Welcome, ${newUser.name}! Account created.`);
  };

  const handleLoginUser = (user) => {
    setCurrentUser(user);
    setAuthModalOpen(false);
    setToastMessage(`Welcome back, ${user.name}!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setToastMessage("Logged out successfully.");
  };

  return html`
    <${React.Fragment}>
      <div className="site-bg-video-wrap" aria-hidden="true">
        <video
          className="site-bg-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="images/asr-hills-bg.jpg"
        >
          <source src="videos/asr-hills-bg.mp4" type="video/mp4" />
        </video>
        <div className="site-bg-overlay"></div>
      </div>

      <${Header}
        bookingCount=${bookings.length}
        currentUser=${currentUser}
        onSelectRoomPage=${selectRoomPage}
        onOpenBookings=${() => setBookingsModalOpen(true)}
        onOpenDashboard=${() => setDashboardOpen(true)}
        onOpenAdmin=${() => setAdminModalOpen(true)}
        onOpenAuth=${() => setAuthModalOpen(true)}
        onLogout=${handleLogout}
      />

      <${Hero}
        onQuickFilter=${selectRoomPage}
        onQuickSearch=${({ category, guests, budget }) => {
          selectRoomPage(category || "all");
          setMinGuests(guests || 1);
          setMaxPrice(budget || 0);
          const roomsEl = document.getElementById("rooms");
          if (roomsEl) roomsEl.scrollIntoView({ behavior: "smooth" });
        }}
        onOpenDetails=${setDetailsRoomId}
      />

      <${RoomsSection}
        filter=${filter}
        onFilterChange=${selectRoomPage}
        search=${search}
        onSearchChange=${setSearch}
        minGuests=${minGuests}
        onMinGuestsChange=${setMinGuests}
        maxPrice=${maxPrice}
        onMaxPriceChange=${setMaxPrice}
        sort=${sort}
        onSortChange=${setSort}
        rooms=${filteredRooms}
        bookings=${bookings}
        availCheckIn=${availCheckIn}
        availCheckOut=${availCheckOut}
        onAvailCheckInChange=${setAvailCheckIn}
        onAvailCheckOutChange=${setAvailCheckOut}
        onCheckAvailability=${handleCheckAvailability}
        onResetAvailability=${handleResetAvailability}
        unavailableRoomIds=${unavailableRoomIds}
        availabilityLabel=${availabilityLabel}
        checkingAvailability=${checkingAvailability}
        onOpenDetails=${setDetailsRoomId}
        onOpenBooking=${setBookingRoomId}
        onResetFilters=${() => {
          selectRoomPage("all");
          setSearch("");
          setMinGuests(1);
          setMaxPrice(0);
          setSort("default");
          handleResetAvailability();
        }}
      />

      <${GallerySection} onOpenDetails=${setDetailsRoomId} />

      <${CompareSection} onQuickFilter=${selectRoomPage} />

      <${FacilitiesSection} />

      <${LocationSection} />

      <${ReviewsSection}
        reviews=${reviews}
        currentUser=${currentUser}
        onSubmitReview=${handleAddReview}
      />

      <${ContactSection} onNotify=${setToastMessage} />

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <strong>SK Rooms</strong> — Colorful & Comfortable AC & Non-AC Stays
          </div>
          <div>© ${new Date().getFullYear()} SK Rooms. All rights reserved.</div>
        </div>
      </footer>

      <${DetailsModal}
        room=${detailsRoom}
        onClose=${() => setDetailsRoomId(null)}
        onBook=${(roomId) => {
          setDetailsRoomId(null);
          setBookingRoomId(roomId);
        }}
      />

      <${BookingModal}
        room=${bookingRoom}
        currentUser=${currentUser}
        defaultCheckIn=${defaultCheckIn}
        defaultCheckOut=${defaultCheckOut}
        onClose=${() => setBookingRoomId(null)}
        onConfirm=${handleConfirmBooking}
        onSendNotification=${handleSendNotification}
        onOpenReceipt=${(bk) => {
          setBookingRoomId(null);
          setReceiptBooking(bk);
        }}
      />

      <${MyBookingsModal}
        isOpen=${bookingsModalOpen}
        bookings=${bookings}
        onClose=${() => setBookingsModalOpen(false)}
        onCancelBooking=${handleCancelBooking}
        onSendNotification=${handleSendNotification}
        onMarkPaid=${handleMarkBookingPaid}
        onOpenReceipt=${(bk) => {
          setBookingsModalOpen(false);
          setReceiptBooking(bk);
        }}
      />

      <${ReceiptModal}
        booking=${receiptBooking}
        onClose=${() => setReceiptBooking(null)}
      />

      <${AuthModal}
        isOpen=${authModalOpen}
        users=${users}
        onClose=${() => setAuthModalOpen(false)}
        onRegisterUser=${handleRegisterUser}
        onLoginUser=${handleLoginUser}
      />

      <${DashboardDrawer}
        isOpen=${dashboardOpen}
        rooms=${ROOMS}
        bookings=${bookings}
        notifications=${notifications}
        backendOnline=${backendOnline}
        apiBase=${apiBase}
        lanUrls=${lanUrls}
        onSaveApiBase=${handleSaveApiBase}
        onCheckReminders=${handleCheckReminders}
        onOpenAdmin=${() => setAdminModalOpen(true)}
        onClose=${() => setDashboardOpen(false)}
        onOpenBooking=${setBookingRoomId}
        onOpenBookings=${() => setBookingsModalOpen(true)}
      />

      <${AdminDashboardModal}
        isOpen=${adminModalOpen}
        bookings=${bookings}
        notifications=${notifications}
        reviews=${reviews}
        users=${users}
        onClose=${() => setAdminModalOpen(false)}
        onMarkPaid=${handleMarkBookingPaid}
        onCancelBooking=${handleCancelBooking}
        onOpenReceipt=${(bk) => {
          setAdminModalOpen(false);
          setReceiptBooking(bk);
        }}
        onSendNotification=${handleSendNotification}
        onCheckReminders=${handleCheckReminders}
        onRefreshBackend=${() => syncWithBackend(true)}
      />

      <${ChatWidget}
        isOpen=${chatOpen}
        onToggle=${() => setChatOpen((prev) => !prev)}
        onClose=${() => setChatOpen(false)}
        currentUser=${currentUser}
        bookings=${bookings}
        onFilterAndScroll=${(cat) => {
          setFilter(cat || "all");
          const roomsEl = document.getElementById("rooms");
          if (roomsEl) roomsEl.scrollIntoView({ behavior: "smooth" });
        }}
        onOpenBooking=${setBookingRoomId}
        onOpenBookings=${() => setBookingsModalOpen(true)}
      />

      <nav className="mobile-bottom-nav" aria-label="Mobile app navigation">
        <a href="#home" className="mobile-nav-item">
          <span className="mobile-nav-icon">🏠</span>
          <span>Home</span>
        </a>
        <a href="#rooms" className="mobile-nav-item">
          <span className="mobile-nav-icon">🛏️</span>
          <span>Rooms</span>
        </a>
        <button type="button" className="mobile-nav-item" onClick=${() => setBookingsModalOpen(true)}>
          <span className="mobile-nav-icon">
            🧾
            ${bookings.length > 0
              ? html`<em className="mobile-nav-badge">${bookings.length}</em>`
              : null}
          </span>
          <span>Bookings</span>
        </button>
        <button
          type="button"
          className="mobile-nav-item"
          onClick=${() => {
            if (currentUser) {
              handleLogout();
            } else {
              setAuthModalOpen(true);
            }
          }}
        >
          <span className="mobile-nav-icon">👤</span>
          <span>${currentUser ? currentUser.name.split(" ")[0] : "Login"}</span>
        </button>
      </nav>

      <div className=${`toast ${toastMessage ? "show" : ""}`} role="status" aria-live="polite">
        ${toastMessage}
      </div>
    <//>
  `;
}

ReactDOM.createRoot(document.getElementById("root")).render(html`<${App} />`);
