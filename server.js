const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const os = require("node:os");
const { DatabaseSync } = require("node:sqlite");

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const LEGACY_DB_FILE = path.join(DATA_DIR, "db.json");
const SQLITE_DB_FILE = path.join(DATA_DIR, "sk_rooms.db");
const SCHEMA_FILE = path.join(ROOT_DIR, "schema.sql");
const GST_RATE = 0.12;

const ROOMS_CATALOG = [
  { id: "ac-standard", roomNumber: "101", name: "Standard AC Room", category: "ac", categoryLabel: "AC Room", pricePerNight: 1499, maxGuests: 2 },
  { id: "nonac-budget", roomNumber: "104", name: "Budget Non-AC Single Room", category: "non-ac", categoryLabel: "Non-AC Room", pricePerNight: 799, maxGuests: 1 },
  { id: "nonac-standard", roomNumber: "106", name: "Standard Non-AC Double Room", category: "non-ac", categoryLabel: "Non-AC Room", pricePerNight: 1099, maxGuests: 2 },
  { id: "nonac-comfort", roomNumber: "108", name: "Colorful Non-AC Comfort Room", category: "non-ac", categoryLabel: "Non-AC Room", pricePerNight: 1299, maxGuests: 2 },
  { id: "ac-deluxe", roomNumber: "202", name: "Deluxe AC Double Room", category: "ac", categoryLabel: "AC Room", pricePerNight: 2199, maxGuests: 3 },
  { id: "ac-twin", roomNumber: "204", name: "Superior AC Lounge Room", category: "ac", categoryLabel: "AC Room", pricePerNight: 2499, maxGuests: 3 },
  { id: "nonac-family", roomNumber: "205", name: "Family Non-AC Twin Room", category: "non-ac", categoryLabel: "Non-AC Room", pricePerNight: 1499, maxGuests: 4 },
  { id: "ac-suite", roomNumber: "301", name: "Executive AC Family Suite", category: "ac", categoryLabel: "AC Room", pricePerNight: 2999, maxGuests: 4 }
];

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".ico": "image/x-icon"
};

let sqlDb = null;

function mapBookingRow(row) {
  if (!row) return null;
  return {
    bookingId: row.booking_id,
    roomId: row.room_id,
    roomName: row.room_name,
    category: row.category,
    categoryLabel: row.category_label,
    guestName: row.guest_name,
    guestPhone: row.guest_phone,
    guestEmail: row.guest_email,
    guests: row.guests,
    checkIn: row.check_in,
    checkOut: row.check_out,
    nights: row.nights,
    total: row.total,
    paymentMode: row.payment_mode,
    paymentStatus: row.payment_status || (String(row.payment_mode || "").toLowerCase().includes("cash") || String(row.payment_mode || "").toLowerCase().includes("desk") ? "Pay Cash at Desk" : "Paid"),
    paymentRef: row.payment_ref || "",
    receiptNo: row.receipt_no || `RCPT-${String(row.booking_id || "").replace(/^SKR-/, "")}`,
    statusStep: row.status_step,
    createdAt: row.created_at,
    requests: row.requests
  };
}

function mapUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    salt: row.salt,
    passwordHash: row.password_hash,
    createdAt: row.created_at
  };
}

function mapNotificationRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    bookingId: row.booking_id,
    type: row.type,
    channel: row.channel,
    recipientName: row.recipient_name,
    recipientPhone: row.recipient_phone,
    recipientEmail: row.recipient_email,
    subject: row.subject,
    message: row.message,
    status: row.status,
    createdAt: row.created_at
  };
}

const VALID_NOTIFICATION_TYPES = new Set([
  "booking_confirmation",
  "booking_cancellation",
  "checkin_reminder",
  "payment_confirmation"
]);

function buildNotificationPayload(type, booking) {
  const totalText = `₹${Number(booking.total || 0).toLocaleString("en-IN")}`;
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

function recordNotification(db, type, booking, channel = "email_sms") {
  const safeType = VALID_NOTIFICATION_TYPES.has(type) ? type : "booking_confirmation";
  const { subject, message } = buildNotificationPayload(safeType, booking);
  const notification = {
    id: `NTF-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    bookingId: booking.bookingId,
    type: safeType,
    channel: booking.guestEmail ? channel : "sms",
    recipientName: booking.guestName || "Guest",
    recipientPhone: booking.guestPhone || "",
    recipientEmail: booking.guestEmail || "",
    subject,
    message,
    status: "Sent",
    createdAt: new Date().toISOString()
  };
  db.prepare(`
    INSERT INTO notifications (
      id, booking_id, type, channel, recipient_name, recipient_phone,
      recipient_email, subject, message, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    notification.id,
    notification.bookingId,
    notification.type,
    notification.channel,
    notification.recipientName,
    notification.recipientPhone,
    notification.recipientEmail,
    notification.subject,
    notification.message,
    notification.status,
    notification.createdAt
  );
  return notification;
}

const VALID_SMS_PROVIDERS = new Set(["none", "fast2sms", "twilio", "webhook"]);

function maskSecret(secret) {
  const raw = String(secret || "").trim();
  if (!raw) return "";
  if (raw.length <= 7) return "••••";
  return `${raw.slice(0, 3)}••••${raw.slice(-3)}`;
}

function getSmsSettings(db) {
  const row = db.prepare("SELECT * FROM sms_settings WHERE id = 1 LIMIT 1").get();
  if (row) {
    return {
      provider: VALID_SMS_PROVIDERS.has(row.provider) ? row.provider : "none",
      enabled: Boolean(row.enabled),
      apiKey: row.api_key || "",
      senderId: row.sender_id || "SKROOM",
      accountSid: row.account_sid || "",
      fromNumber: row.from_number || "",
      webhookUrl: row.webhook_url || "",
      updatedAt: row.updated_at || ""
    };
  }
  const envProvider = String(process.env.SMS_PROVIDER || "none").trim().toLowerCase();
  return {
    provider: VALID_SMS_PROVIDERS.has(envProvider) ? envProvider : "none",
    enabled: envProvider !== "none" && Boolean(process.env.SMS_API_KEY || process.env.TWILIO_AUTH_TOKEN || process.env.SMS_WEBHOOK_URL),
    apiKey: String(process.env.SMS_API_KEY || process.env.TWILIO_AUTH_TOKEN || "").trim(),
    senderId: String(process.env.SMS_SENDER_ID || "SKROOM").trim(),
    accountSid: String(process.env.TWILIO_ACCOUNT_SID || "").trim(),
    fromNumber: String(process.env.TWILIO_FROM || "").trim(),
    webhookUrl: String(process.env.SMS_WEBHOOK_URL || "").trim(),
    updatedAt: ""
  };
}

function sanitizeSmsSettings(cfg) {
  return {
    provider: cfg.provider,
    enabled: Boolean(cfg.enabled),
    senderId: cfg.senderId,
    accountSid: cfg.accountSid,
    fromNumber: cfg.fromNumber,
    webhookUrl: cfg.webhookUrl,
    hasApiKey: Boolean(cfg.apiKey),
    maskedApiKey: maskSecret(cfg.apiKey),
    updatedAt: cfg.updatedAt || ""
  };
}

function saveSmsSettings(db, body) {
  const existing = getSmsSettings(db);
  const providerRaw = String(body.provider !== undefined ? body.provider : existing.provider).trim().toLowerCase();
  const provider = VALID_SMS_PROVIDERS.has(providerRaw) ? providerRaw : "none";
  const enabled = body.enabled !== undefined ? Boolean(body.enabled) : existing.enabled;
  const apiKey = body.clearApiKey
    ? ""
    : String(body.apiKey || "").trim() || existing.apiKey;
  const senderId = String(body.senderId !== undefined ? body.senderId : existing.senderId || "SKROOM").trim() || "SKROOM";
  const accountSid = String(body.accountSid !== undefined ? body.accountSid : existing.accountSid).trim();
  const fromNumber = String(body.fromNumber !== undefined ? body.fromNumber : existing.fromNumber).trim();
  const webhookUrl = String(body.webhookUrl !== undefined ? body.webhookUrl : existing.webhookUrl).trim();
  const updatedAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO sms_settings (
      id, provider, enabled, api_key, sender_id, account_sid, from_number, webhook_url, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      provider = excluded.provider,
      enabled = excluded.enabled,
      api_key = excluded.api_key,
      sender_id = excluded.sender_id,
      account_sid = excluded.account_sid,
      from_number = excluded.from_number,
      webhook_url = excluded.webhook_url,
      updated_at = excluded.updated_at
  `).run(provider, enabled ? 1 : 0, apiKey, senderId, accountSid, fromNumber, webhookUrl, updatedAt);

  return getSmsSettings(db);
}

function normalizePhoneForSms(rawPhone) {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (digits.length === 10) {
    return { valid: true, local10: digits, e164: `+91${digits}` };
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return { valid: true, local10: digits.slice(2), e164: `+${digits}` };
  }
  if (digits.length >= 10 && digits.length <= 15) {
    return { valid: true, local10: digits.slice(-10), e164: `+${digits}` };
  }
  return { valid: false, local10: digits, e164: digits };
}

async function dispatchSmsViaGateway(cfg, phone, message, meta = {}) {
  const normalized = normalizePhoneForSms(phone);
  if (!normalized.valid) {
    return {
      sent: false,
      provider: cfg.provider,
      status: "SMS Skipped (Invalid Phone)",
      detail: "Provide a valid 10-digit mobile number."
    };
  }
  if (!cfg.enabled || cfg.provider === "none") {
    return {
      sent: false,
      provider: cfg.provider,
      status: "Sent (Local Log)",
      detail: "SMS gateway is set to Local Log mode. Configure Fast2SMS, Twilio, or Custom Webhook in Admin → SMS API to send live SMS."
    };
  }

  try {
    if (cfg.provider === "fast2sms") {
      if (!cfg.apiKey) {
        return { sent: false, provider: "fast2sms", status: "SMS Failed (Missing API Key)", detail: "Fast2SMS API key is missing." };
      }
      const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: cfg.apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          route: "q",
          message: String(message || "").slice(0, 480),
          language: "english",
          numbers: normalized.local10
        }),
        signal: AbortSignal.timeout(10000)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.return === false) {
        const errMsg = data.message || `HTTP ${res.status}`;
        return { sent: false, provider: "fast2sms", status: "SMS Failed (Fast2SMS)", detail: String(errMsg) };
      }
      return {
        sent: true,
        provider: "fast2sms",
        status: "SMS Delivered (Fast2SMS)",
        detail: `Dispatched to ${normalized.local10}`,
        providerResponseId: data.request_id || ""
      };
    }

    if (cfg.provider === "twilio") {
      if (!cfg.accountSid || !cfg.apiKey || !cfg.fromNumber) {
        return {
          sent: false,
          provider: "twilio",
          status: "SMS Failed (Incomplete Config)",
          detail: "Twilio Account SID, Auth Token, and From Number are required."
        };
      }
      const authHeader = Buffer.from(`${cfg.accountSid}:${cfg.apiKey}`).toString("base64");
      const formBody = new URLSearchParams({
        To: normalized.e164,
        From: cfg.fromNumber,
        Body: String(message || "").slice(0, 1200)
      });
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(cfg.accountSid)}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${authHeader}`,
            "Content-Type": "application/x-www-form-urlencoded"
          },
          body: formBody.toString(),
          signal: AbortSignal.timeout(10000)
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          sent: false,
          provider: "twilio",
          status: "SMS Failed (Twilio)",
          detail: String(data.message || `HTTP ${res.status}`)
        };
      }
      return {
        sent: true,
        provider: "twilio",
        status: "SMS Delivered (Twilio)",
        detail: `Dispatched to ${normalized.e164}`,
        providerResponseId: data.sid || ""
      };
    }

    if (cfg.provider === "webhook") {
      if (!/^https?:\/\//i.test(cfg.webhookUrl)) {
        return {
          sent: false,
          provider: "webhook",
          status: "SMS Failed (Invalid Webhook)",
          detail: "Webhook URL must start with http:// or https://."
        };
      }
      const headers = { "Content-Type": "application/json" };
      if (cfg.apiKey) {
        headers.Authorization = `Bearer ${cfg.apiKey}`;
      }
      const res = await fetch(cfg.webhookUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          to: normalized.e164,
          phone: normalized.local10,
          message: String(message || ""),
          senderId: cfg.senderId || "SKROOM",
          ...meta
        }),
        signal: AbortSignal.timeout(10000)
      });
      if (!res.ok) {
        return {
          sent: false,
          provider: "webhook",
          status: `SMS Failed (HTTP ${res.status})`,
          detail: `Webhook responded with HTTP ${res.status}.`
        };
      }
      return {
        sent: true,
        provider: "webhook",
        status: "SMS Delivered (Webhook)",
        detail: `Dispatched to ${normalized.e164}`
      };
    }

    return { sent: false, provider: cfg.provider, status: "Sent (Local Log)", detail: "Unsupported SMS provider." };
  } catch (err) {
    return {
      sent: false,
      provider: cfg.provider,
      status: "SMS Failed (Network)",
      detail: err && err.message ? err.message : "Network request failed."
    };
  }
}

async function recordNotificationWithSms(db, type, booking, channel = "email_sms") {
  const notification = recordNotification(db, type, booking, channel);
  if (channel !== "email" && booking.guestPhone) {
    const cfg = getSmsSettings(db);
    const smsResult = await dispatchSmsViaGateway(cfg, booking.guestPhone, notification.message, {
      bookingId: booking.bookingId,
      type: notification.type,
      guestName: booking.guestName
    });
    notification.status = smsResult.status;
    notification.smsDelivery = smsResult;
    db.prepare("UPDATE notifications SET status = ? WHERE id = ?").run(notification.status, notification.id);
  }
  return notification;
}

const SEED_REVIEWS = [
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

function seedRoomsSql(db) {
  const upsertRoom = db.prepare(`
    INSERT INTO rooms (id, room_number, name, category, category_label, price_per_night, max_guests)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      room_number = excluded.room_number,
      name = excluded.name,
      category = excluded.category,
      category_label = excluded.category_label,
      price_per_night = excluded.price_per_night,
      max_guests = excluded.max_guests
  `);
  for (const r of ROOMS_CATALOG) {
    upsertRoom.run(r.id, r.roomNumber, r.name, r.category, r.categoryLabel, r.pricePerNight, r.maxGuests);
  }
}

function seedReviewsSql(db) {
  const existing = db.prepare("SELECT COUNT(*) AS cnt FROM reviews").get().cnt;
  if (existing > 0) return;
  const ins = db.prepare(
    "INSERT OR IGNORE INTO reviews (id, guest_name, room_id, room_name, category, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  for (const rev of SEED_REVIEWS) {
    ins.run(rev.id, rev.guestName, rev.roomId, rev.roomName, rev.category, rev.rating, rev.comment, rev.createdAt);
  }
}

function migrateLegacyJsonIfNeeded(db) {
  if (!fs.existsSync(LEGACY_DB_FILE)) return;
  try {
    const raw = fs.readFileSync(LEGACY_DB_FILE, "utf8");
    const parsed = JSON.parse(raw);
    const existingUsers = db.prepare("SELECT COUNT(*) AS cnt FROM users").get().cnt;
    const existingBookings = db.prepare("SELECT COUNT(*) AS cnt FROM bookings").get().cnt;
    const existingInquiries = db.prepare("SELECT COUNT(*) AS cnt FROM inquiries").get().cnt;

    if (existingUsers === 0 && Array.isArray(parsed.users) && parsed.users.length > 0) {
      const insUser = db.prepare(
        "INSERT OR IGNORE INTO users (id, name, phone, email, salt, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
      );
      for (const u of parsed.users) {
        if (u && u.id && u.email && u.salt && u.passwordHash) {
          insUser.run(u.id, u.name || "", u.phone || "", u.email.toLowerCase(), u.salt, u.passwordHash, u.createdAt || new Date().toISOString());
        }
      }
    }

    if (existingBookings === 0 && Array.isArray(parsed.bookings) && parsed.bookings.length > 0) {
      const insBooking = db.prepare(`
        INSERT OR IGNORE INTO bookings (
          booking_id, room_id, room_name, category, category_label,
          guest_name, guest_phone, guest_email, guests,
          check_in, check_out, nights, total, payment_mode, status_step, created_at, requests
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const b of parsed.bookings) {
        if (b && b.bookingId && b.roomId) {
          insBooking.run(
            b.bookingId, b.roomId, b.roomName || "", b.category || "ac", b.categoryLabel || "AC Room",
            b.guestName || "", b.guestPhone || "", b.guestEmail || "", Number(b.guests) || 1,
            b.checkIn || "", b.checkOut || "", Number(b.nights) || 1, Number(b.total) || 0,
            b.paymentMode || "UPI / GPay / PhonePe", Number(b.statusStep) || 1, b.createdAt || "", b.requests || ""
          );
        }
      }
    }

    if (existingInquiries === 0 && Array.isArray(parsed.inquiries) && parsed.inquiries.length > 0) {
      const insInq = db.prepare(
        "INSERT OR IGNORE INTO inquiries (id, name, phone, message, created_at) VALUES (?, ?, ?, ?, ?)"
      );
      for (const q of parsed.inquiries) {
        if (q && q.id) {
          insInq.run(q.id, q.name || "", q.phone || "", q.message || "", q.createdAt || new Date().toISOString());
        }
      }
    }
  } catch {
    // Ignore malformed legacy db.json
  }
}

function ensureBookingPaymentColumns(db) {
  const cols = db.prepare("PRAGMA table_info(bookings)").all().map((c) => c.name);
  if (!cols.includes("payment_status")) {
    db.exec("ALTER TABLE bookings ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'Paid';");
  }
  if (!cols.includes("payment_ref")) {
    db.exec("ALTER TABLE bookings ADD COLUMN payment_ref TEXT NOT NULL DEFAULT '';");
  }
  if (!cols.includes("receipt_no")) {
    db.exec("ALTER TABLE bookings ADD COLUMN receipt_no TEXT NOT NULL DEFAULT '';");
  }
}

function getSqlDb() {
  if (sqlDb) return sqlDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  sqlDb = new DatabaseSync(SQLITE_DB_FILE);
  sqlDb.exec("PRAGMA journal_mode = WAL;");
  sqlDb.exec(fs.readFileSync(SCHEMA_FILE, "utf8"));
  ensureBookingPaymentColumns(sqlDb);
  seedRoomsSql(sqlDb);
  seedReviewsSql(sqlDb);
  migrateLegacyJsonIfNeeded(sqlDb);
  return sqlDb;
}

function ensureDatabase() {
  getSqlDb();
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, storedHash) {
  const { hash } = hashPassword(password, salt);
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(storedHash, "hex"));
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    createdAt: user.createdAt
  };
}

function calculateNights(checkInStr, checkOutStr) {
  if (!checkInStr || !checkOutStr) return 0;
  const start = new Date(`${checkInStr}T00:00:00`);
  const end = new Date(`${checkOutStr}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    ...CORS_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > 1024 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

function getLanUrls(port) {
  const urls = [];
  const interfaces = os.networkInterfaces();
  for (const entries of Object.values(interfaces)) {
    for (const info of entries || []) {
      if (info && info.family === "IPv4" && !info.internal) {
        urls.push(`http://${info.address}:${port}`);
      }
    }
  }
  return urls;
}

async function handleApi(req, res, pathname, searchParams = new URLSearchParams()) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS_HEADERS);
    return res.end();
  }

  if (req.method === "GET" && (pathname === "/api" || pathname === "/api/docs")) {
    return sendJson(res, 200, {
      service: "SK Rooms REST API",
      version: "1.0.0",
      database: "SQLite (data/sk_rooms.db)",
      endpoints: [
        { method: "GET", path: "/api", description: "API index and endpoint directory" },
        { method: "GET", path: "/api/health", description: "Server and SQLite database health check" },
        { method: "GET", path: "/api/stats", description: "Live counts of rooms, availability, bookings, users, and inquiries" },
        { method: "GET", path: "/api/rooms", description: "List rooms (optional query: category, maxPrice, guests, q, available)" },
        { method: "GET", path: "/api/availability", description: "Check room availability for checkIn & checkOut dates" },
        { method: "GET", path: "/api/rooms/:id", description: "Get a single room and its booking count" },
        { method: "POST", path: "/api/quote", description: "Calculate nights, subtotal, 12% GST, and total payable" },
        { method: "GET", path: "/api/reviews", description: "List verified customer reviews and average rating" },
        { method: "POST", path: "/api/reviews", description: "Submit a customer review and star rating" },
        { method: "GET", path: "/api/admin/overview", description: "Full Admin Dashboard metrics, bookings, users, inquiries, notifications & reviews" },
        { method: "POST", path: "/api/auth/register", description: "Register a new user account" },
        { method: "POST", path: "/api/auth/login", description: "Authenticate a user by email or phone" },
        { method: "GET", path: "/api/users", description: "List registered users (public fields only)" },
        { method: "GET", path: "/api/bookings", description: "List bookings (optional query: roomId, phone, q)" },
        { method: "POST", path: "/api/bookings", description: "Create a new room booking" },
        { method: "GET", path: "/api/bookings/:id", description: "Get booking by bookingId (e.g. SKR-1234)" },
        { method: "PATCH", path: "/api/bookings/:id", description: "Update booking dates, guests, paymentMode, paymentStatus, or requests" },
        { method: "POST", path: "/api/bookings/:id/pay", description: "Confirm UPI/QR/Cash payment & generate receipt + payment notification" },
        { method: "DELETE", path: "/api/bookings/:id", description: "Cancel/delete a booking by bookingId" },
        { method: "GET", path: "/api/inquiries", description: "List contact inquiries" },
        { method: "POST", path: "/api/inquiries", description: "Submit a contact inquiry" },
        { method: "GET", path: "/api/notifications", description: "List Email & SMS notification logs (optional: bookingId, type)" },
        { method: "POST", path: "/api/notifications/send", description: "Send & log Email/SMS notification for a booking" },
        { method: "POST", path: "/api/notifications/check-reminders", description: "Trigger check-in reminders for today/tomorrow arrivals" },
        { method: "GET", path: "/api/sms/config", description: "Get configured SMS API provider & masked credentials" },
        { method: "POST", path: "/api/sms/config", description: "Save SMS API provider configuration (Fast2SMS, Twilio, Webhook, Local Log)" },
        { method: "POST", path: "/api/sms/send", description: "Send an SMS immediately via the configured SMS API & log delivery" },
        { method: "POST", path: "/api/chat", description: "SK Rooms chatbot assistant response" }
      ]
    });
  }

  if (req.method === "GET" && pathname === "/api/health") {
    const db = getSqlDb();
    const roomsCount = db.prepare("SELECT COUNT(*) AS cnt FROM rooms").get().cnt;
    return sendJson(res, 200, {
      ok: true,
      service: "SK Rooms API",
      database: "SQLite (data/sk_rooms.db)",
      roomsCount,
      lanUrls: getLanUrls(PORT),
      timestamp: new Date().toISOString()
    });
  }

  if (req.method === "GET" && pathname === "/api/stats") {
    const db = getSqlDb();
    const roomsCount = db.prepare("SELECT COUNT(*) AS cnt FROM rooms").get().cnt;
    const bookedCount = db.prepare("SELECT COUNT(DISTINCT room_id) AS cnt FROM bookings").get().cnt;
    const bookingsCount = db.prepare("SELECT COUNT(*) AS cnt FROM bookings").get().cnt;
    const usersCount = db.prepare("SELECT COUNT(*) AS cnt FROM users").get().cnt;
    const inquiriesCount = db.prepare("SELECT COUNT(*) AS cnt FROM inquiries").get().cnt;
    const notificationsCount = db.prepare("SELECT COUNT(*) AS cnt FROM notifications").get().cnt;
    return sendJson(res, 200, {
      roomsCount,
      availableCount: Math.max(0, roomsCount - bookedCount),
      bookedCount,
      bookingsCount,
      usersCount,
      inquiriesCount,
      notificationsCount
    });
  }

  if (req.method === "GET" && pathname === "/api/availability") {
    const db = getSqlDb();
    const checkIn = String(searchParams.get("checkIn") || "").trim();
    const checkOut = String(searchParams.get("checkOut") || "").trim();
    const guests = Math.max(1, Number(searchParams.get("guests") || 1));
    const category = String(searchParams.get("category") || "").trim().toLowerCase();

    if (checkIn && checkOut && calculateNights(checkIn, checkOut) <= 0) {
      return sendJson(res, 400, { error: "Check-out date must be after check-in date." });
    }

    const busyRows = checkIn && checkOut
      ? db.prepare("SELECT DISTINCT room_id FROM bookings WHERE check_in < ? AND check_out > ?").all(checkOut, checkIn)
      : db.prepare("SELECT DISTINCT room_id FROM bookings").all();
    const busySet = new Set(busyRows.map((r) => r.room_id));

    const rooms = db
      .prepare(`
        SELECT id, room_number AS roomNumber, name, category, category_label AS categoryLabel,
               price_per_night AS pricePerNight, max_guests AS maxGuests
        FROM rooms
        ORDER BY room_number ASC
      `)
      .all()
      .filter((r) => (!category || category === "all" || r.category === category) && r.maxGuests >= guests)
      .map((r) => ({ ...r, isAvailable: !busySet.has(r.id) }));

    return sendJson(res, 200, {
      checkIn,
      checkOut,
      guests,
      availableCount: rooms.filter((r) => r.isAvailable).length,
      unavailableRoomIds: Array.from(busySet),
      rooms
    });
  }

  if (req.method === "GET" && pathname === "/api/reviews") {
    const db = getSqlDb();
    const reviews = db
      .prepare(`
        SELECT id, guest_name AS guestName, room_id AS roomId, room_name AS roomName,
               category, rating, comment, created_at AS createdAt
        FROM reviews
        ORDER BY created_at DESC, rowid DESC
      `)
      .all();
    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1))
        : 5.0;
    return sendJson(res, 200, { avgRating, totalReviews: reviews.length, reviews });
  }

  if (req.method === "POST" && pathname === "/api/reviews") {
    const body = await parseJsonBody(req);
    const guestName = String(body.guestName || "").trim();
    const comment = String(body.comment || "").trim();
    const rating = Math.min(Math.max(Math.round(Number(body.rating) || 5), 1), 5);
    const roomId = String(body.roomId || "").trim();

    if (guestName.length < 2 || comment.length < 4) {
      return sendJson(res, 400, { error: "Please enter your name and a short review comment." });
    }

    const db = getSqlDb();
    const room = roomId
      ? db.prepare("SELECT id, name, room_number AS roomNumber, category FROM rooms WHERE id = ? LIMIT 1").get(roomId)
      : null;

    const review = {
      id: `REV-${Date.now()}`,
      guestName,
      roomId: room ? room.id : "",
      roomName: room ? `${room.name} (Room ${room.roomNumber})` : "SK Rooms Stay",
      category: room ? room.category : "all",
      rating,
      comment,
      createdAt: new Date().toISOString()
    };

    db.prepare(`
      INSERT INTO reviews (id, guest_name, room_id, room_name, category, rating, comment, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(review.id, review.guestName, review.roomId, review.roomName, review.category, review.rating, review.comment, review.createdAt);

    return sendJson(res, 201, { review });
  }

  if (req.method === "GET" && pathname === "/api/admin/overview") {
    const db = getSqlDb();
    const roomsCount = db.prepare("SELECT COUNT(*) AS cnt FROM rooms").get().cnt;
    const bookedDistinct = db.prepare("SELECT COUNT(DISTINCT room_id) AS cnt FROM bookings").get().cnt;
    const bookings = db.prepare("SELECT * FROM bookings ORDER BY created_iso DESC, rowid DESC").all().map(mapBookingRow);
    const users = db.prepare("SELECT id, name, phone, email, created_at AS createdAt FROM users ORDER BY created_at DESC, rowid DESC").all();
    const inquiries = db.prepare("SELECT id, name, phone, message, created_at AS createdAt FROM inquiries ORDER BY created_at DESC, rowid DESC").all();
    const notifications = db.prepare("SELECT * FROM notifications ORDER BY created_at DESC, rowid DESC LIMIT 60").all().map(mapNotificationRow);
    const reviews = db.prepare("SELECT id, guest_name AS guestName, room_id AS roomId, room_name AS roomName, category, rating, comment, created_at AS createdAt FROM reviews ORDER BY created_at DESC, rowid DESC").all();
    const smsConfig = sanitizeSmsSettings(getSmsSettings(db));

    const revenueTotal = bookings.reduce((s, b) => s + Number(b.total || 0), 0);
    const paidTotal = bookings
      .filter((b) => (b.paymentStatus || "Paid") === "Paid")
      .reduce((s, b) => s + Number(b.total || 0), 0);
    const pendingCashTotal = Math.max(0, revenueTotal - paidTotal);
    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1))
        : 5.0;

    return sendJson(res, 200, {
      stats: {
        roomsCount,
        availableCount: Math.max(0, roomsCount - bookedDistinct),
        bookedCount: bookedDistinct,
        bookingsCount: bookings.length,
        revenueTotal,
        paidTotal,
        pendingCashTotal,
        usersCount: users.length,
        inquiriesCount: inquiries.length,
        notificationsCount: notifications.length,
        reviewsCount: reviews.length,
        avgRating
      },
      bookings,
      users,
      inquiries,
      notifications,
      reviews,
      smsConfig
    });
  }

  if (req.method === "GET" && pathname === "/api/rooms") {
    const db = getSqlDb();
    const conditions = [];
    const params = [];

    const category = String(searchParams.get("category") || "").trim().toLowerCase();
    if (category === "ac" || category === "non-ac") {
      conditions.push("r.category = ?");
      params.push(category);
    }

    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    if (maxPrice > 0) {
      conditions.push("r.price_per_night <= ?");
      params.push(maxPrice);
    }

    const guests = Number(searchParams.get("guests") || 0);
    if (guests > 0) {
      conditions.push("r.max_guests >= ?");
      params.push(guests);
    }

    const q = String(searchParams.get("q") || "").trim().toLowerCase();
    if (q) {
      const pattern = `%${q}%`;
      conditions.push("(lower(r.name) LIKE ? OR lower(r.room_number) LIKE ? OR lower(r.category_label) LIKE ?)");
      params.push(pattern, pattern, pattern);
    }

    const available = String(searchParams.get("available") || "").trim().toLowerCase();
    if (available === "true" || available === "1") {
      conditions.push("NOT EXISTS(SELECT 1 FROM bookings b WHERE b.room_id = r.id)");
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = db.prepare(`
      SELECT r.id, r.room_number AS roomNumber, r.name, r.category, r.category_label AS categoryLabel,
             r.price_per_night AS pricePerNight, r.max_guests AS maxGuests,
             EXISTS(SELECT 1 FROM bookings b WHERE b.room_id = r.id) AS isBooked
      FROM rooms r
      ${whereClause}
      ORDER BY r.room_number ASC
    `).all(...params);
    return sendJson(res, 200, {
      rooms: rows.map((row) => ({ ...row, isBooked: Boolean(row.isBooked) }))
    });
  }

  const roomMatch = pathname.match(/^\/api\/rooms\/([^/]+)$/);
  if (req.method === "GET" && roomMatch) {
    const db = getSqlDb();
    const roomId = decodeURIComponent(roomMatch[1]);
    const row = db.prepare(`
      SELECT r.id, r.room_number AS roomNumber, r.name, r.category, r.category_label AS categoryLabel,
             r.price_per_night AS pricePerNight, r.max_guests AS maxGuests,
             (SELECT COUNT(*) FROM bookings b WHERE b.room_id = r.id) AS bookingsCount
      FROM rooms r
      WHERE r.id = ? OR r.room_number = ?
      LIMIT 1
    `).get(roomId, roomId);
    if (!row) {
      return sendJson(res, 404, { error: "Room not found." });
    }
    return sendJson(res, 200, {
      room: { ...row, isBooked: row.bookingsCount > 0 }
    });
  }

  if (req.method === "POST" && pathname === "/api/quote") {
    const body = await parseJsonBody(req);
    const db = getSqlDb();
    const room = db.prepare(`
      SELECT id, room_number AS roomNumber, name, category, category_label AS categoryLabel,
             price_per_night AS pricePerNight, max_guests AS maxGuests
      FROM rooms WHERE id = ? OR room_number = ?
      LIMIT 1
    `).get(String(body.roomId || ""), String(body.roomId || ""));
    if (!room) {
      return sendJson(res, 404, { error: "Selected room does not exist." });
    }
    const checkIn = String(body.checkIn || "");
    const checkOut = String(body.checkOut || "");
    const nights = calculateNights(checkIn, checkOut);
    if (nights <= 0) {
      return sendJson(res, 400, { error: "Check-out date must be after check-in date." });
    }
    const subtotal = room.pricePerNight * nights;
    const tax = Math.round(subtotal * GST_RATE);
    return sendJson(res, 200, {
      roomId: room.id,
      roomName: `${room.name} (Room ${room.roomNumber})`,
      pricePerNight: room.pricePerNight,
      nights,
      subtotal,
      gstRate: GST_RATE,
      tax,
      total: subtotal + tax
    });
  }

  if (req.method === "GET" && pathname === "/api/users") {
    const db = getSqlDb();
    const users = db
      .prepare("SELECT id, name, phone, email, created_at AS createdAt FROM users ORDER BY created_at DESC, rowid DESC")
      .all();
    return sendJson(res, 200, { users });
  }

  if (req.method === "POST" && pathname === "/api/auth/register") {
    const body = await parseJsonBody(req);
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!name || phone.replace(/\D/g, "").length < 10 || !email.includes("@") || password.length < 4) {
      return sendJson(res, 400, { error: "Please enter valid name, 10-digit phone, email, and password (4+ chars)." });
    }

    const db = getSqlDb();
    const existing = db.prepare("SELECT id FROM users WHERE lower(email) = ? OR phone = ? LIMIT 1").get(email, phone);
    if (existing) {
      return sendJson(res, 409, { error: "An account with this email or mobile number already exists." });
    }

    const { salt, hash } = hashPassword(password);
    const newUser = {
      id: `USR-${Date.now()}`,
      name,
      phone,
      email,
      salt,
      passwordHash: hash,
      createdAt: new Date().toISOString()
    };

    db.prepare(
      "INSERT INTO users (id, name, phone, email, salt, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(newUser.id, newUser.name, newUser.phone, newUser.email, newUser.salt, newUser.passwordHash, newUser.createdAt);

    return sendJson(res, 201, {
      user: sanitizeUser(newUser),
      token: crypto.randomBytes(24).toString("hex")
    });
  }

  if (req.method === "POST" && pathname === "/api/auth/login") {
    const body = await parseJsonBody(req);
    const identifier = String(body.identifier || body.email || "").trim();
    const password = String(body.password || "");

    if (!identifier || !password) {
      return sendJson(res, 400, { error: "Email/mobile and password are required." });
    }

    const db = getSqlDb();
    const lowerId = identifier.toLowerCase();
    const userRow = db
      .prepare("SELECT * FROM users WHERE lower(email) = ? OR phone = ? LIMIT 1")
      .get(lowerId, identifier);
    const user = mapUserRow(userRow);

    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      return sendJson(res, 401, { error: "Invalid email/mobile or password." });
    }

    return sendJson(res, 200, {
      user: sanitizeUser(user),
      token: crypto.randomBytes(24).toString("hex")
    });
  }

  if (req.method === "GET" && pathname === "/api/bookings") {
    const db = getSqlDb();
    const conditions = [];
    const params = [];

    const roomId = String(searchParams.get("roomId") || "").trim();
    if (roomId) {
      conditions.push("room_id = ?");
      params.push(roomId);
    }

    const phone = String(searchParams.get("phone") || "").trim();
    if (phone) {
      conditions.push("guest_phone LIKE ?");
      params.push(`%${phone}%`);
    }

    const q = String(searchParams.get("q") || "").trim().toLowerCase();
    if (q) {
      const pattern = `%${q}%`;
      conditions.push("(lower(booking_id) LIKE ? OR lower(guest_name) LIKE ? OR lower(room_name) LIKE ?)");
      params.push(pattern, pattern, pattern);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = db
      .prepare(`SELECT * FROM bookings ${whereClause} ORDER BY created_iso DESC, rowid DESC`)
      .all(...params);
    return sendJson(res, 200, { bookings: rows.map(mapBookingRow) });
  }

  if (req.method === "POST" && pathname === "/api/bookings") {
    const body = await parseJsonBody(req);
    const db = getSqlDb();
    const room = db.prepare(`
      SELECT id, room_number AS roomNumber, name, category, category_label AS categoryLabel,
             price_per_night AS pricePerNight, max_guests AS maxGuests
      FROM rooms WHERE id = ?
    `).get(String(body.roomId || ""));
    if (!room) {
      return sendJson(res, 404, { error: "Selected room does not exist." });
    }

    const guestName = String(body.guestName || "").trim();
    const guestPhone = String(body.guestPhone || "").trim();
    const guestEmail = String(body.guestEmail || "").trim();
    const guests = Math.min(Math.max(Number(body.guests) || 1, 1), room.maxGuests);
    const checkIn = String(body.checkIn || "");
    const checkOut = String(body.checkOut || "");
    const nights = calculateNights(checkIn, checkOut);

    if (!guestName || guestPhone.replace(/\D/g, "").length < 10) {
      return sendJson(res, 400, { error: "Valid guest name and 10-digit mobile number are required." });
    }

    if (guestEmail && !guestEmail.includes("@")) {
      return sendJson(res, 400, { error: "Please enter a valid email address or leave it blank." });
    }

    if (nights <= 0) {
      return sendJson(res, 400, { error: "Check-out date must be after check-in date." });
    }

    const subtotal = room.pricePerNight * nights;
    const tax = Math.round(subtotal * GST_RATE);
    const total = subtotal + tax;
    const bookingNum = Math.floor(1000 + Math.random() * 9000);
    const paymentMode = String(body.paymentMode || "UPI Payment");
    const isCashPayment =
      paymentMode.toLowerCase().includes("cash") || paymentMode.toLowerCase().includes("desk");
    const paymentStatus = isCashPayment ? "Pay Cash at Desk" : "Paid";
    const rawRef = String(body.paymentRef || "").trim();
    const paymentRef =
      rawRef ||
      (isCashPayment
        ? `CASH-DUE-${bookingNum}`
        : `UTR${Date.now().toString().slice(-8)}`);
    const receiptNo = `RCPT-${bookingNum}`;

    const newBooking = {
      bookingId: `SKR-${bookingNum}`,
      roomId: room.id,
      roomName: `${room.name} (Room ${room.roomNumber})`,
      category: room.category,
      categoryLabel: room.categoryLabel,
      guestName,
      guestPhone,
      guestEmail,
      guests,
      checkIn,
      checkOut,
      nights,
      total,
      paymentMode,
      paymentStatus,
      paymentRef,
      receiptNo,
      statusStep: 1,
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      requests: String(body.requests || "").trim()
    };

    db.prepare(`
      INSERT INTO bookings (
        booking_id, room_id, room_name, category, category_label,
        guest_name, guest_phone, guest_email, guests,
        check_in, check_out, nights, total, payment_mode, payment_status, payment_ref, receipt_no,
        status_step, created_at, requests
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      newBooking.bookingId,
      newBooking.roomId,
      newBooking.roomName,
      newBooking.category,
      newBooking.categoryLabel,
      newBooking.guestName,
      newBooking.guestPhone,
      newBooking.guestEmail,
      newBooking.guests,
      newBooking.checkIn,
      newBooking.checkOut,
      newBooking.nights,
      newBooking.total,
      newBooking.paymentMode,
      newBooking.paymentStatus,
      newBooking.paymentRef,
      newBooking.receiptNo,
      newBooking.statusStep,
      newBooking.createdAt,
      newBooking.requests
    );

    const createdNotifications = [await recordNotificationWithSms(db, "booking_confirmation", newBooking)];
    if (!isCashPayment) {
      createdNotifications.push(await recordNotificationWithSms(db, "payment_confirmation", newBooking));
    }

    return sendJson(res, 201, { booking: newBooking, notifications: createdNotifications });
  }

  const bookingPayMatch = pathname.match(/^\/api\/bookings\/([^/]+)\/pay$/);
  if (req.method === "POST" && bookingPayMatch) {
    const targetId = decodeURIComponent(bookingPayMatch[1]).toUpperCase();
    const db = getSqlDb();
    const existingRow = db.prepare("SELECT * FROM bookings WHERE upper(booking_id) = ? LIMIT 1").get(targetId);
    if (!existingRow) {
      return sendJson(res, 404, { error: "Booking not found." });
    }
    const body = await parseJsonBody(req);
    const nextMode = String(body.paymentMode || existingRow.payment_mode || "Cash Payment").trim();
    const nextRef =
      String(body.paymentRef || "").trim() || `PAID-${Date.now().toString().slice(-6)}`;
    const nextReceipt = existingRow.receipt_no || `RCPT-${targetId.replace(/^SKR-/, "")}`;

    db.prepare(`
      UPDATE bookings
      SET payment_mode = ?, payment_status = 'Paid', payment_ref = ?, receipt_no = ?
      WHERE upper(booking_id) = ?
    `).run(nextMode, nextRef, nextReceipt, targetId);

    const updatedBooking = mapBookingRow(
      db.prepare("SELECT * FROM bookings WHERE upper(booking_id) = ? LIMIT 1").get(targetId)
    );
    const notification = await recordNotificationWithSms(db, "payment_confirmation", updatedBooking);
    return sendJson(res, 200, { booking: updatedBooking, notification });
  }

  const bookingMatch = pathname.match(/^\/api\/bookings\/([^/]+)$/);
  if (bookingMatch) {
    const targetId = decodeURIComponent(bookingMatch[1]).toUpperCase();
    const db = getSqlDb();

    if (req.method === "GET") {
      const bookingRow = db.prepare("SELECT * FROM bookings WHERE upper(booking_id) = ? LIMIT 1").get(targetId);
      if (!bookingRow) return sendJson(res, 404, { error: "Booking not found." });
      return sendJson(res, 200, { booking: mapBookingRow(bookingRow) });
    }

    if (req.method === "PATCH") {
      const existingRow = db.prepare("SELECT * FROM bookings WHERE upper(booking_id) = ? LIMIT 1").get(targetId);
      if (!existingRow) return sendJson(res, 404, { error: "Booking not found." });
      const room = db.prepare("SELECT price_per_night AS pricePerNight, max_guests AS maxGuests FROM rooms WHERE id = ?").get(existingRow.room_id);

      const body = await parseJsonBody(req);
      const nextCheckIn = body.checkIn !== undefined ? String(body.checkIn) : existingRow.check_in;
      const nextCheckOut = body.checkOut !== undefined ? String(body.checkOut) : existingRow.check_out;
      const nights = calculateNights(nextCheckIn, nextCheckOut);
      if (nights <= 0) {
        return sendJson(res, 400, { error: "Check-out date must be after check-in date." });
      }
      const maxGuests = room ? room.maxGuests : existingRow.guests;
      const nextGuests = body.guests !== undefined ? Math.min(Math.max(Number(body.guests) || 1, 1), maxGuests) : existingRow.guests;
      const pricePerNight = room ? room.pricePerNight : Math.round(existingRow.total / Math.max(1, existingRow.nights));
      const subtotal = pricePerNight * nights;
      const nextTotal = subtotal + Math.round(subtotal * GST_RATE);
      const nextPaymentMode = body.paymentMode !== undefined ? String(body.paymentMode) : existingRow.payment_mode;
      const nextRequests = body.requests !== undefined ? String(body.requests).trim() : existingRow.requests;

      db.prepare(`
        UPDATE bookings
        SET guests = ?, check_in = ?, check_out = ?, nights = ?, total = ?, payment_mode = ?, requests = ?
        WHERE upper(booking_id) = ?
      `).run(nextGuests, nextCheckIn, nextCheckOut, nights, nextTotal, nextPaymentMode, nextRequests, targetId);

      const updatedRow = db.prepare("SELECT * FROM bookings WHERE upper(booking_id) = ? LIMIT 1").get(targetId);
      return sendJson(res, 200, { booking: mapBookingRow(updatedRow) });
    }

    if (req.method === "DELETE") {
      const existingRow = db.prepare("SELECT * FROM bookings WHERE upper(booking_id) = ? LIMIT 1").get(targetId);
      if (!existingRow) {
        return sendJson(res, 404, { error: "Booking not found." });
      }
      const cancelledBooking = mapBookingRow(existingRow);
      db.prepare("DELETE FROM bookings WHERE upper(booking_id) = ?").run(targetId);
      const notification = await recordNotificationWithSms(db, "booking_cancellation", cancelledBooking);
      return sendJson(res, 200, { ok: true, deletedId: targetId, notification });
    }
  }

  if (req.method === "GET" && pathname === "/api/notifications") {
    const db = getSqlDb();
    const conditions = [];
    const params = [];

    const bookingId = String(searchParams.get("bookingId") || "").trim().toUpperCase();
    if (bookingId) {
      conditions.push("upper(booking_id) = ?");
      params.push(bookingId);
    }

    const type = String(searchParams.get("type") || "").trim();
    if (type && VALID_NOTIFICATION_TYPES.has(type)) {
      conditions.push("type = ?");
      params.push(type);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = db
      .prepare(`SELECT * FROM notifications ${whereClause} ORDER BY created_at DESC, rowid DESC LIMIT 60`)
      .all(...params);
    return sendJson(res, 200, { notifications: rows.map(mapNotificationRow) });
  }

  if (req.method === "POST" && pathname === "/api/notifications/send") {
    const body = await parseJsonBody(req);
    const bookingId = String(body.bookingId || "").trim().toUpperCase();
    const type = String(body.type || "").trim();
    const channel = String(body.channel || "email_sms").trim();

    if (!bookingId || !VALID_NOTIFICATION_TYPES.has(type)) {
      return sendJson(res, 400, { error: "Valid bookingId and notification type are required." });
    }

    const db = getSqlDb();
    const bookingRow = db.prepare("SELECT * FROM bookings WHERE upper(booking_id) = ? LIMIT 1").get(bookingId);
    if (!bookingRow) {
      return sendJson(res, 404, { error: "Booking not found." });
    }

    const notification = await recordNotificationWithSms(db, type, mapBookingRow(bookingRow), channel);
    return sendJson(res, 201, { notification });
  }

  if (req.method === "POST" && pathname === "/api/notifications/check-reminders") {
    const db = getSqlDb();
    const now = new Date();
    const formatYmd = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const todayYmd = formatYmd(now);
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const tomorrowYmd = formatYmd(tomorrow);

    const upcoming = db
      .prepare("SELECT * FROM bookings WHERE check_in IN (?, ?)")
      .all(todayYmd, tomorrowYmd)
      .map(mapBookingRow);

    const sent = [];
    for (const booking of upcoming) {
      const alreadySent = db
        .prepare("SELECT id FROM notifications WHERE upper(booking_id) = ? AND type = 'checkin_reminder' LIMIT 1")
        .get(booking.bookingId.toUpperCase());
      if (!alreadySent) {
        sent.push(await recordNotificationWithSms(db, "checkin_reminder", booking));
      }
    }

    return sendJson(res, 200, { checkedDates: [todayYmd, tomorrowYmd], sentCount: sent.length, notifications: sent });
  }

  if (req.method === "GET" && pathname === "/api/sms/config") {
    const db = getSqlDb();
    return sendJson(res, 200, { config: sanitizeSmsSettings(getSmsSettings(db)) });
  }

  if (req.method === "POST" && pathname === "/api/sms/config") {
    const body = await parseJsonBody(req);
    const providerRaw = String(body.provider || "none").trim().toLowerCase();
    if (!VALID_SMS_PROVIDERS.has(providerRaw)) {
      return sendJson(res, 400, { error: "Provider must be none, fast2sms, twilio, or webhook." });
    }
    const db = getSqlDb();
    const saved = saveSmsSettings(db, body);
    return sendJson(res, 200, { config: sanitizeSmsSettings(saved) });
  }

  if (req.method === "POST" && pathname === "/api/sms/send") {
    const body = await parseJsonBody(req);
    const db = getSqlDb();
    const bookingId = String(body.bookingId || "").trim().toUpperCase();
    const bookingRow = bookingId
      ? db.prepare("SELECT * FROM bookings WHERE upper(booking_id) = ? LIMIT 1").get(bookingId)
      : null;
    const booking = bookingRow ? mapBookingRow(bookingRow) : null;

    const phone = String(body.phone || (booking ? booking.guestPhone : "")).trim();
    const safeType = VALID_NOTIFICATION_TYPES.has(String(body.type || "").trim())
      ? String(body.type).trim()
      : "booking_confirmation";
    const fallbackPayload = booking ? buildNotificationPayload(safeType, booking) : null;
    const message = String(body.message || (fallbackPayload ? fallbackPayload.message : "")).trim();

    if (!phone || !message) {
      return sendJson(res, 400, { error: "Mobile phone number and SMS message are required." });
    }

    const cfg = getSmsSettings(db);
    const smsDelivery = await dispatchSmsViaGateway(cfg, phone, message, {
      bookingId: booking ? booking.bookingId : "DIRECT-SMS",
      type: safeType
    });

    const notification = {
      id: `NTF-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      bookingId: booking ? booking.bookingId : "DIRECT-SMS",
      type: safeType,
      channel: "sms",
      recipientName: String(body.recipientName || (booking ? booking.guestName : "Guest")).trim(),
      recipientPhone: phone,
      recipientEmail: booking ? booking.guestEmail : "",
      subject: fallbackPayload ? fallbackPayload.subject : "Direct SMS Dispatch - SK Rooms",
      message,
      status: smsDelivery.status,
      createdAt: new Date().toISOString()
    };

    db.prepare(`
      INSERT INTO notifications (
        id, booking_id, type, channel, recipient_name, recipient_phone,
        recipient_email, subject, message, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      notification.id,
      notification.bookingId,
      notification.type,
      notification.channel,
      notification.recipientName,
      notification.recipientPhone,
      notification.recipientEmail,
      notification.subject,
      notification.message,
      notification.status,
      notification.createdAt
    );

    return sendJson(res, smsDelivery.sent ? 200 : 202, {
      ok: smsDelivery.sent,
      smsDelivery,
      notification
    });
  }

  if (req.method === "GET" && pathname === "/api/inquiries") {
    const db = getSqlDb();
    const inquiries = db
      .prepare("SELECT id, name, phone, message, created_at AS createdAt FROM inquiries ORDER BY created_at DESC, rowid DESC")
      .all();
    return sendJson(res, 200, { inquiries });
  }

  if (req.method === "POST" && pathname === "/api/inquiries") {
    const body = await parseJsonBody(req);
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !phone || !message) {
      return sendJson(res, 400, { error: "Name, phone, and inquiry details are required." });
    }

    const db = getSqlDb();
    const inquiry = {
      id: `INQ-${Date.now()}`,
      name,
      phone,
      message,
      createdAt: new Date().toISOString()
    };
    db.prepare("INSERT INTO inquiries (id, name, phone, message, created_at) VALUES (?, ?, ?, ?, ?)").run(
      inquiry.id,
      inquiry.name,
      inquiry.phone,
      inquiry.message,
      inquiry.createdAt
    );

    return sendJson(res, 201, { inquiry });
  }

  if (req.method === "POST" && pathname === "/api/chat") {
    const body = await parseJsonBody(req);
    const rawMessage = String(body.message || "").trim();
    const userName = String(body.userName || "").trim();

    if (!rawMessage) {
      return sendJson(res, 400, { error: "Message is required." });
    }

    const db = getSqlDb();
    const bookedRows = db.prepare("SELECT DISTINCT room_id FROM bookings").all();
    const bookedIds = new Set(bookedRows.map((b) => b.room_id));
    const q = rawMessage.toLowerCase();

    const availableRooms = ROOMS_CATALOG.filter((r) => !bookedIds.has(r.id));
    const acRooms = ROOMS_CATALOG.filter((r) => r.category === "ac");
    const nonAcRooms = ROOMS_CATALOG.filter((r) => r.category === "non-ac");

    let reply = "";
    let recommendedRoomId = null;
    let action = null;
    let quickReplies = ["AC Rooms", "Non-AC Budget", "ASR Location", "Contact Owner"];

    if (/^(hi|hello|hey|namaste|hii+|good\s*(morning|afternoon|evening))\b/.test(q)) {
      reply = `${userName ? `Hello ${userName}! ` : "Hello! "}Welcome to SK Rooms in Paderu, ASR District. I can help you compare AC & Non-AC rooms, check live availability (${availableRooms.length}/${ROOMS_CATALOG.length} rooms free), plan sightseeing, or start a booking.`;
      quickReplies = ["Show AC Rooms", "Show Non-AC Rooms", "Cheapest Room", "Book a Room"];
    } else if (/(non[\s-]*ac|budget|cheap|low price|799|104|106|108|205)/.test(q)) {
      const list = nonAcRooms
        .map((r) => `• Room ${r.roomNumber} (${r.name}): ₹${r.pricePerNight}/night, max ${r.maxGuests} guests${bookedIds.has(r.id) ? " [Booked]" : " [Available]"}`)
        .join("\n");
      reply = `Our Non-AC Rooms start at ₹799/night with high-speed ceiling fans, fresh ventilation & free Wi-Fi:\n${list}`;
      const freeNonAc = nonAcRooms.find((r) => !bookedIds.has(r.id)) || nonAcRooms[0];
      recommendedRoomId = freeNonAc.id;
      action = { type: "filter", value: "non-ac", label: "Explore Non-AC Rooms" };
      quickReplies = ["Book Budget ₹799", "AC Rooms", "Facilities"];
    } else if (/(\bac\b|air\s*condition|deluxe|suite|lounge|101|202|204|301)/.test(q)) {
      const list = acRooms
        .map((r) => `• Room ${r.roomNumber} (${r.name}): ₹${r.pricePerNight}/night, max ${r.maxGuests} guests${bookedIds.has(r.id) ? " [Booked]" : " [Available]"}`)
        .join("\n");
      reply = `Our AC Rooms feature quiet inverter cooling & hot water starting at ₹1,499/night:\n${list}`;
      const freeAc = acRooms.find((r) => !bookedIds.has(r.id)) || acRooms[0];
      recommendedRoomId = freeAc.id;
      action = { type: "filter", value: "ac", label: "Explore AC Rooms" };
      quickReplies = ["Book Standard AC", "Book Executive Suite", "Compare Prices"];
    } else if (/(family|3\s*guest|4\s*guest|three|four|group|big room)/.test(q)) {
      reply = "For 3–4 guests or families, I recommend:\n• Family Non-AC Twin Room (Room 205) — ₹1,499/night (Two Double Beds, 4 guests)\n• Executive AC Family Suite (Room 301) — ₹2,999/night (King + Twin Bed, 4 guests, Complimentary Breakfast)\n• Deluxe AC Double Room (Room 202) — ₹2,199/night (3 guests)";
      recommendedRoomId = "ac-suite";
      action = { type: "book", roomId: "ac-suite", label: "Book Family Suite (301)" };
      quickReplies = ["Book Room 205 (Non-AC)", "Book Room 301 (AC)", "Facilities"];
    } else if (/(price|rate|cost|tarif|gst|tax|compare|under)/.test(q)) {
      reply = "Room tariffs at SK Rooms (12% GST added at checkout):\n• Non-AC: ₹799 (Single 104), ₹1,099 (Double 106), ₹1,299 (Comfort 108), ₹1,499 (Family Twin 205)\n• AC: ₹1,499 (Standard 101), ₹2,199 (Deluxe 202), ₹2,499 (Superior Lounge 204), ₹2,999 (Executive Suite 301)";
      action = { type: "scroll", target: "#compare", label: "Compare AC vs Non-AC" };
      quickReplies = ["AC Rooms", "Non-AC Budget", "Book a Room"];
    } else if (/(where|location|address|map|asr|paderu|araku|lambasing|vanajangi|borra|chaparai|distance)/.test(q)) {
      reply = "SK Rooms is located at Main Bazaar Road, Near Central Bus Stand, Paderu — Alluri Sitharama Raju (ASR) District, Andhra Pradesh.\nNearby spots:\n• Vanajangi Sunrise Hills: 12 km (~30 mins)\n• Lambasinghi: 38 km (~1 hr)\n• Araku Valley: 42 km (~1 hr 10 mins)\n• Chaparai Waterfalls: 52 km | Borra Caves: 58 km";
      action = { type: "scroll", target: "#location", label: "View ASR District Map" };
      quickReplies = ["AC Rooms", "Contact Owner", "Book a Room"];
    } else if (/(wifi|wi-fi|parking|food|breakfast|water|backup|check.?in|check.?out|facilit|amenit)/.test(q)) {
      reply = "Included at SK Rooms: Free high-speed Wi-Fi, 24-hr power backup, hot water geysers, Smart/LED TVs, CCTV security, gated parking, and laundry/room service. Standard check-in is 12:00 PM & check-out is 11:00 AM.";
      action = { type: "scroll", target: "#facilities", label: "See All Facilities" };
      quickReplies = ["Check Prices", "AC Rooms", "Non-AC Budget"];
    } else if (/(contact|phone|call|number|whatsapp|email|owner|help|support)/.test(q)) {
      reply = "You can reach the SK Rooms owner directly:\n• Phone / WhatsApp: +91 6281324877\n• Email: thangulasiva84@gmail.com\nOr ask me here to pick & book a room right away!";
      action = { type: "whatsapp", label: "Chat on WhatsApp" };
      quickReplies = ["AC Rooms", "Non-AC Budget", "ASR Location"];
    } else if (/(book|reserve|availability|available|how to|my booking)/.test(q)) {
      reply = `Currently ${availableRooms.length} out of ${ROOMS_CATALOG.length} rooms are open for instant booking! Tap 'Book Now' on any room card, choose check-in/check-out dates & payment mode (UPI/Card/Pay at Hotel), and confirm immediately. Want me to open a room for you?`;
      const suggested = availableRooms[0] || ROOMS_CATALOG[0];
      recommendedRoomId = suggested.id;
      action = { type: "book", roomId: suggested.id, label: `Book ${suggested.name}` };
      quickReplies = ["Book Budget ₹799", "Book Standard AC", "My Bookings"];
    } else {
      reply = `I'm the SK Rooms Assistant! Currently ${availableRooms.length}/${ROOMS_CATALOG.length} AC & Non-AC rooms are available in Paderu, ASR District (₹799 – ₹2,999/night). Ask me about room prices, AC vs Non-AC, family rooms, ASR sightseeing, or booking help.`;
      quickReplies = ["AC Rooms", "Non-AC Budget", "Family Rooms", "ASR Location"];
    }

    return sendJson(res, 200, {
      reply,
      recommendedRoomId,
      action,
      quickReplies
    });
  }

  return sendJson(res, 404, { error: "API route not found." });
}

function serveStaticFile(req, res, pathname) {
  const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  if (
    relativePath.startsWith("data/") ||
    relativePath === "server.js" ||
    relativePath === "package.json" ||
    relativePath === "schema.sql"
  ) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    return res.end("Forbidden");
  }

  const filePath = path.resolve(ROOT_DIR, relativePath);
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      return res.end("Not Found");
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const rangeHeader = req.headers.range;

    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), stats.size - 1) : stats.size - 1;
        if (start >= stats.size || start > end) {
          res.writeHead(416, { "Content-Range": `bytes */${stats.size}` });
          return res.end();
        }
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${stats.size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
          "Content-Type": contentType
        });
        return fs.createReadStream(filePath, { start, end }).pipe(res);
      }
    }

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "Accept-Ranges": "bytes"
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    try {
      await handleApi(req, res, pathname, url.searchParams);
    } catch (err) {
      sendJson(res, 400, { error: err.message || "Bad Request" });
    }
    return;
  }

  serveStaticFile(req, res, pathname);
});

ensureDatabase();
server.listen(PORT, "0.0.0.0", () => {
  console.log(`SK Rooms server running at http://localhost:${PORT}`);
  for (const lanUrl of getLanUrls(PORT)) {
    console.log(`Mobile / Wi-Fi URL: ${lanUrl}`);
  }
});
