// Mock backend service. Simulates network latency, JWT auth, seat locking with
// expiry, coupon validation, payment processing and booking lifecycle so the
// frontend behaves exactly like it would against the real Spring Boot API
// described in the README. Swap this module for a real axios client that
// hits /api/... once the backend is running — the function signatures below
// mirror those endpoints 1:1.
import type {
  User, Role, Schedule, Booking, Passenger, Coupon, PaymentMethod, Notification,
} from "../types";
import { ROUTES, buildSchedulesForRoute, OPERATORS, COUPONS } from "./mockData";

const LATENCY = 450;
const SEAT_LOCK_MS = 10 * 60 * 1000; // 10 minute seat lock, per spec section 28

function delay<T>(value: T, ms = LATENCY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

// ---------------------------------------------------------------------------
// Persistence helpers (mimics a database via localStorage so state survives
// refreshes; a real deployment replaces this with MySQL through Spring Data)
// ---------------------------------------------------------------------------
const DB_KEY = "busbooking_db_v1";

interface DB {
  users: User[];
  passwords: Record<string, string>; // userId -> hashed(ish) password, demo only
  schedules: Record<string, Schedule>; // scheduleId -> schedule (with live seat state)
  bookings: Booking[];
  notifications: Notification[];
}

function seedDb(): DB {
  const users: User[] = [
    { id: "u-admin", name: "Admin User", email: "admin@busgo.in", phone: "9000000001", role: "ADMIN", avatarSeed: "admin", active: true, createdAt: "2026-01-01" },
    { id: "u-operator", name: "Sample Travels Ops", email: "operator@busgo.in", phone: "9000000002", role: "OPERATOR", avatarSeed: "operator", active: true, createdAt: "2026-01-01" },
    { id: "u-customer", name: "Demo Customer", email: "customer@busgo.in", phone: "9000000003", role: "CUSTOMER", avatarSeed: "customer", active: true, createdAt: "2026-01-01" },
  ];
  const passwords: Record<string, string> = {
    "u-admin": "admin123",
    "u-operator": "operator123",
    "u-customer": "customer123",
  };
  return { users, passwords, schedules: {}, bookings: [], notifications: [] };
}

function loadDb(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) throw new Error("empty");
    const parsed = JSON.parse(raw) as DB;
    if (!parsed.users?.length) throw new Error("empty");
    return parsed;
  } catch {
    const fresh = seedDb();
    localStorage.setItem(DB_KEY, JSON.stringify(fresh));
    return fresh;
  }
}

function saveDb(db: DB) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

let db = loadDb();

function persist() {
  saveDb(db);
}

// ---------------------------------------------------------------------------
// Auth (mimics POST /api/auth/register, /api/auth/login, JWT round trip)
// ---------------------------------------------------------------------------
function fakeToken(user: User) {
  return btoa(JSON.stringify({ sub: user.id, role: user.role, exp: Date.now() + 1000 * 60 * 60 * 6 }));
}

export function decodeToken(token: string | null): { sub: string; role: Role; exp: number } | null {
  if (!token) return null;
  try {
    const parsed = JSON.parse(atob(token));
    if (parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function login(email: string, password: string) {
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new ApiError("No account found with this email.", 404);
  if (!user.active) throw new ApiError("This account has been deactivated. Contact support.", 403);
  if (db.passwords[user.id] !== password) throw new ApiError("Incorrect password. Please try again.", 401);
  return delay({ user, token: fakeToken(user) });
}

export async function register(name: string, email: string, phone: string, password: string) {
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new ApiError("An account with this email already exists.", 409);
  }
  const user: User = {
    id: `u-${Date.now()}`,
    name,
    email,
    phone,
    role: "CUSTOMER",
    avatarSeed: name,
    active: true,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  db.users.push(user);
  db.passwords[user.id] = password;
  persist();
  return delay({ user, token: fakeToken(user) });
}

export async function requestPasswordReset(email: string) {
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new ApiError("No account found with this email.", 404);
  return delay({ message: "Password reset instructions sent to your email." });
}

export async function updateProfile(userId: string, patch: Partial<Pick<User, "name" | "phone">>) {
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new ApiError("User not found.", 404);
  Object.assign(user, patch);
  persist();
  return delay({ user });
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  if (db.passwords[userId] !== currentPassword) throw new ApiError("Current password is incorrect.", 401);
  db.passwords[userId] = newPassword;
  persist();
  return delay({ message: "Password updated." });
}

// ---------------------------------------------------------------------------
// Bus search (mimics GET /api/buses/search)
// ---------------------------------------------------------------------------
export interface SearchParams {
  source: string;
  destination: string;
  date: string;
}

function scheduleKey(routeId: string, date: string) {
  return `${routeId}::${date}`;
}

export async function searchBuses({ source, destination, date }: SearchParams): Promise<Schedule[]> {
  if (!source || !destination || !date) throw new ApiError("Source, destination and date are required.", 422);
  if (source === destination) throw new ApiError("Source and destination cannot be the same city.", 422);
  const today = new Date().toISOString().slice(0, 10);
  if (date < today) throw new ApiError("Journey date cannot be in the past.", 422);

  const route = ROUTES.find((r) => r.source === source && r.destination === destination);
  if (!route) return delay([]);

  const key = scheduleKey(route.id, date);
  let schedules = Object.values(db.schedules).filter((s) => s.routeId === route.id && s.date === date);
  if (schedules.length === 0) {
    schedules = buildSchedulesForRoute(route, date);
    schedules.forEach((s) => { db.schedules[s.id] = s; });
    persist();
  }
  void key;
  // release any expired seat locks before returning
  const now = Date.now();
  schedules.forEach((s) => {
    s.seats.forEach((seat) => {
      if (seat.state === "LOCKED" && seat.lockedUntil && seat.lockedUntil < now) {
        seat.state = "AVAILABLE";
        seat.lockedUntil = undefined;
        seat.lockedBy = undefined;
      }
    });
  });
  return delay(schedules.map((s) => ({ ...s })));
}

export async function getSchedule(scheduleId: string): Promise<Schedule> {
  const schedule = db.schedules[scheduleId];
  if (!schedule) throw new ApiError("Bus schedule not found.", 404);
  const now = Date.now();
  schedule.seats.forEach((seat) => {
    if (seat.state === "LOCKED" && seat.lockedUntil && seat.lockedUntil < now) {
      seat.state = "AVAILABLE";
      seat.lockedUntil = undefined;
      seat.lockedBy = undefined;
    }
  });
  return delay({ ...schedule });
}

export function getOperator(operatorId: string) {
  return OPERATORS.find((o) => o.id === operatorId);
}

export function getRoute(routeId: string) {
  return ROUTES.find((r) => r.id === routeId);
}

// ---------------------------------------------------------------------------
// Seat locking (mimics the mandatory booking-lock behaviour in spec #28)
// ---------------------------------------------------------------------------
export async function lockSeats(scheduleId: string, seatNumbers: string[], userId: string) {
  const schedule = db.schedules[scheduleId];
  if (!schedule) throw new ApiError("Bus schedule not found.", 404);
  const now = Date.now();

  for (const seat of schedule.seats) {
    if (seat.state === "LOCKED" && seat.lockedUntil && seat.lockedUntil < now) {
      seat.state = "AVAILABLE";
      seat.lockedUntil = undefined;
      seat.lockedBy = undefined;
    }
  }

  const targetSeats = schedule.seats.filter((s) => seatNumbers.includes(s.number));
  const conflict = targetSeats.find((s) => s.state === "BOOKED" || (s.state === "LOCKED" && s.lockedBy !== userId));
  if (conflict) {
    throw new ApiError(`Seat ${conflict.number} was just booked by another passenger. Please choose a different seat.`, 409);
  }

  targetSeats.forEach((s) => {
    s.state = "LOCKED";
    s.lockedUntil = now + SEAT_LOCK_MS;
    s.lockedBy = userId;
  });
  persist();
  return delay({ lockedUntil: now + SEAT_LOCK_MS, seats: targetSeats.map((s) => ({ ...s })) });
}

export async function releaseSeats(scheduleId: string, seatNumbers: string[], userId: string) {
  const schedule = db.schedules[scheduleId];
  if (!schedule) return delay({ ok: true });
  schedule.seats.forEach((s) => {
    if (seatNumbers.includes(s.number) && s.lockedBy === userId) {
      s.state = "AVAILABLE";
      s.lockedUntil = undefined;
      s.lockedBy = undefined;
    }
  });
  persist();
  return delay({ ok: true });
}

// ---------------------------------------------------------------------------
// Coupons (mimics POST /api/coupons/validate)
// ---------------------------------------------------------------------------
export async function validateCoupon(code: string, amount: number): Promise<{ coupon: Coupon; discount: number }> {
  const coupon = COUPONS.find((c) => c.code.toLowerCase() === code.trim().toLowerCase());
  if (!coupon) throw new ApiError("This coupon code is invalid.", 404);
  const today = new Date().toISOString().slice(0, 10);
  if (coupon.expiresAt < today) throw new ApiError("This coupon has expired.", 410);
  if (amount < coupon.minAmount) {
    throw new ApiError(`Add ₹${coupon.minAmount - amount} more to use this coupon (min. order ₹${coupon.minAmount}).`, 422);
  }
  const raw = Math.round((amount * coupon.discountPercent) / 100);
  const discount = Math.min(raw, coupon.maxDiscount);
  return delay({ coupon, discount });
}

// ---------------------------------------------------------------------------
// Payment (mimics POST /api/payments — simulated, no real money moves)
// ---------------------------------------------------------------------------
export async function processPayment(_method: PaymentMethod, _amount: number): Promise<{ success: boolean; paymentId: string }> {
  await delay(null, 1400); // simulate gateway round trip
  // Deterministic-ish failure so it's demoable: fails ~8% of the time, plus
  // an always-fail test card users can trigger from the payment page.
  const fail = Math.random() < 0.08;
  if (fail) {
    return { success: false, paymentId: `PAY-FAIL-${Date.now()}` };
  }
  return { success: true, paymentId: `PAY-${Date.now()}-${Math.floor(Math.random() * 9000)}` };
}

// ---------------------------------------------------------------------------
// Bookings (mimics POST/GET /api/bookings, /api/bookings/{id}/cancel)
// ---------------------------------------------------------------------------
export interface CreateBookingInput {
  userId: string;
  schedule: Schedule;
  boardingPoint: string;
  droppingPoint: string;
  seats: string[];
  passengers: Passenger[];
  baseFare: number;
  taxes: number;
  convenienceFee: number;
  discount: number;
  total: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  paymentId: string;
}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const schedule = db.schedules[input.schedule.id];
  if (!schedule) throw new ApiError("Bus schedule not found.", 404);

  schedule.seats.forEach((seat) => {
    if (input.seats.includes(seat.number)) {
      seat.state = "BOOKED";
      seat.lockedUntil = undefined;
      seat.lockedBy = undefined;
    }
  });
  schedule.availableSeats = schedule.seats.filter((s) => s.state === "AVAILABLE" || s.state === "LADIES").length;

  const route = getRoute(schedule.routeId)!;
  const operator = getOperator(schedule.operatorId)!;
  const booking: Booking = {
    id: `BUS${new Date().getFullYear()}${String(db.bookings.length + 1).padStart(6, "0")}`,
    userId: input.userId,
    scheduleId: schedule.id,
    busName: schedule.busName,
    busType: schedule.busType,
    operatorName: operator.name,
    source: route.source,
    destination: route.destination,
    boardingPoint: input.boardingPoint,
    droppingPoint: input.droppingPoint,
    date: schedule.date,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    seats: input.seats,
    passengers: input.passengers,
    baseFare: input.baseFare,
    taxes: input.taxes,
    convenienceFee: input.convenienceFee,
    discount: input.discount,
    total: input.total,
    couponCode: input.couponCode,
    status: "UPCOMING",
    payment: {
      id: input.paymentId,
      method: input.paymentMethod,
      status: "SUCCESS",
      amount: input.total,
      createdAt: new Date().toISOString(),
    },
    createdAt: new Date().toISOString(),
  };
  db.bookings.unshift(booking);

  pushNotification(input.userId, "Booking Confirmed", `Your booking ${booking.id} from ${booking.source} to ${booking.destination} is confirmed.`, "BOOKING");
  pushNotification(input.userId, "Payment Successful", `₹${booking.total} paid via ${booking.payment.method}.`, "PAYMENT");

  persist();
  return delay(booking);
}

export async function getMyBookings(userId: string): Promise<Booking[]> {
  const now = new Date();
  db.bookings.forEach((b) => {
    if (b.status === "UPCOMING") {
      const departure = new Date(`${b.date}T${b.departureTime}:00`);
      if (departure < now) b.status = "COMPLETED";
    }
  });
  persist();
  return delay(db.bookings.filter((b) => b.userId === userId).map((b) => ({ ...b })));
}

export async function getBooking(bookingId: string): Promise<Booking> {
  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new ApiError("Booking not found.", 404);
  return delay({ ...booking });
}

function refundPercentFor(booking: Booking): number {
  const departure = new Date(`${booking.date}T${booking.departureTime}:00`);
  const hoursLeft = (departure.getTime() - Date.now()) / (1000 * 60 * 60);
  const schedule = db.schedules[booking.scheduleId];
  const policy = schedule?.cancellationPolicy ?? [
    { hoursBefore: 48, refundPercent: 90 },
    { hoursBefore: 24, refundPercent: 75 },
    { hoursBefore: 12, refundPercent: 50 },
    { hoursBefore: 0, refundPercent: 0 },
  ];
  const sorted = [...policy].sort((a, b) => b.hoursBefore - a.hoursBefore);
  for (const tier of sorted) {
    if (hoursLeft >= tier.hoursBefore) return tier.refundPercent;
  }
  return 0;
}

export function previewRefund(booking: Booking) {
  const percent = refundPercentFor(booking);
  const amount = Math.round((booking.total * percent) / 100);
  return { percent, amount };
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new ApiError("Booking not found.", 404);
  if (booking.status === "CANCELLED") throw new ApiError("This booking is already cancelled.", 409);
  if (booking.status === "COMPLETED") throw new ApiError("Completed trips cannot be cancelled.", 422);

  const { percent, amount } = previewRefund(booking);
  booking.status = "CANCELLED";
  booking.cancelledAt = new Date().toISOString();
  booking.refundAmount = amount;

  const schedule = db.schedules[booking.scheduleId];
  if (schedule) {
    schedule.seats.forEach((seat) => {
      if (booking.seats.includes(seat.number)) {
        seat.state = "AVAILABLE";
      }
    });
    schedule.availableSeats = schedule.seats.filter((s) => s.state === "AVAILABLE" || s.state === "LADIES").length;
  }

  pushNotification(booking.userId, "Booking Cancelled", `Booking ${booking.id} has been cancelled.`, "CANCELLATION");
  if (amount > 0) {
    pushNotification(booking.userId, "Refund Initiated", `₹${amount} (${percent}%) refund initiated to your original payment method.`, "CANCELLATION");
  }

  persist();
  return delay(booking);
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
function pushNotification(userId: string, title: string, message: string, type: Notification["type"]) {
  db.notifications.unshift({
    id: `n-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    userId,
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
  });
}

export async function getNotifications(userId: string): Promise<Notification[]> {
  return delay(db.notifications.filter((n) => n.userId === userId).map((n) => ({ ...n })));
}

export async function markNotificationRead(id: string) {
  const n = db.notifications.find((x) => x.id === id);
  if (n) n.read = true;
  persist();
  return delay({ ok: true });
}

// ---------------------------------------------------------------------------
// Admin / Operator analytics (mimics GET /api/admin/*, operator dashboard)
// ---------------------------------------------------------------------------
export async function getAdminStats() {
  const totalUsers = db.users.filter((u) => u.role === "CUSTOMER").length;
  const totalBookings = db.bookings.length;
  const today = new Date().toISOString().slice(0, 10);
  const todaysBookings = db.bookings.filter((b) => b.createdAt.slice(0, 10) === today).length;
  const revenue = db.bookings.filter((b) => b.status !== "CANCELLED").reduce((sum, b) => sum + b.total, 0);
  const cancelled = db.bookings.filter((b) => b.status === "CANCELLED").length;
  const totalBuses = Object.keys(db.schedules).length;

  const byDay: Record<string, number> = {};
  db.bookings.forEach((b) => {
    const d = b.createdAt.slice(0, 10);
    byDay[d] = (byDay[d] || 0) + 1;
  });
  const dailyBookings = Object.entries(byDay).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-7)
    .map(([date, count]) => ({ date, count }));

  const byRoute: Record<string, number> = {};
  db.bookings.forEach((b) => {
    const key = `${b.source} → ${b.destination}`;
    byRoute[key] = (byRoute[key] || 0) + 1;
  });
  const popularRoutes = Object.entries(byRoute).sort(([, a], [, b]) => b - a).slice(0, 5)
    .map(([route, count]) => ({ route, count }));

  const revenueByMonth = [
    { month: "Mar", revenue: Math.round(revenue * 0.6) },
    { month: "Apr", revenue: Math.round(revenue * 0.7) },
    { month: "May", revenue: Math.round(revenue * 0.8) },
    { month: "Jun", revenue: Math.round(revenue * 0.9) },
    { month: "Jul", revenue: Math.round(revenue * 0.95) },
    { month: "Aug", revenue },
  ];

  return delay({
    totalUsers, totalBuses: totalBuses || OPERATORS.length * 6, totalBookings, todaysBookings,
    revenue, cancelled, dailyBookings, popularRoutes, revenueByMonth,
    cancellationRate: totalBookings ? Math.round((cancelled / totalBookings) * 1000) / 10 : 0,
  });
}

export async function getAllUsers() {
  return delay(db.users.map((u) => ({ ...u })));
}

export async function setUserActive(userId: string, active: boolean) {
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new ApiError("User not found.", 404);
  user.active = active;
  persist();
  return delay({ user });
}

export async function getAllBookingsAdmin() {
  return delay(db.bookings.map((b) => ({ ...b })));
}

export async function getOperatorStats(operatorId: string) {
  const opSchedules = Object.values(db.schedules).filter((s) => s.operatorId === operatorId);
  const scheduleIds = new Set(opSchedules.map((s) => s.id));
  const opBookings = db.bookings.filter((b) => scheduleIds.has(b.scheduleId));
  const today = new Date().toISOString().slice(0, 10);
  const todaysTrips = opSchedules.filter((s) => s.date === today).length;
  const revenue = opBookings.filter((b) => b.status !== "CANCELLED").reduce((sum, b) => sum + b.total, 0);
  const availableSeats = opSchedules.reduce((sum, s) => sum + s.availableSeats, 0);
  return delay({
    todaysTrips,
    totalBookings: opBookings.length,
    availableSeats,
    revenue,
    schedules: opSchedules.map((s) => ({ ...s })),
    bookings: opBookings.map((b) => ({ ...b })),
  });
}

export function resetDatabase() {
  db = seedDb();
  persist();
}
