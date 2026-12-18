// Server-only: users are kept in data/users.json.
// Only API routes and server components import this file — never a client component.
import crypto from "crypto";
import { jsonFile } from "./jsonFile";

const db = jsonFile("users.json", []);
const RESERVED_USERNAMES = ["admin", "creators", "support", "help"];

// ---- Session cookie ----
export const SESSION_COOKIE = "creators_session";

// The cookie holds the user id plus a signature, so it can't be edited to log in
// as someone else. Set SESSION_SECRET in .env.local for real use.
const SECRET = process.env.SESSION_SECRET || (process.env.VERCEL
  ? (() => { throw new Error("Set SESSION_SECRET in the Vercel project's environment variables"); })()
  : "dev-only-secret-change-me");
const sign = (id) => crypto.createHmac("sha256", SECRET).update(id).digest("hex");
export const sessionValue = (id) => `${id}.${sign(id)}`;
export function sessionUserId(value) {
  if (!value) return null;
  const i = value.lastIndexOf(".");
  if (i < 1) return null;
  const id = value.slice(0, i);
  const good = Buffer.from(sign(id), "hex");
  const got = Buffer.from(value.slice(i + 1), "hex");
  return good.length === got.length && crypto.timingSafeEqual(good, got) ? id : null;
}

// ---- Passwords ----
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}

function passwordMatches(password, stored) {
  const [salt, hash] = stored.split(":");
  const a = Buffer.from(hash, "hex");
  const b = crypto.scryptSync(password, salt, 64);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// What the browser is allowed to see — never the password hash.
export const publicUser = ({ passwordHash, ...u }) => u;

const norm = (email) => String(email || "").trim().toLowerCase();

// ---- Users ----
export async function findByEmail(email) {
  return (await db.read()).find((u) => u.email === norm(email)) || null;
}

export async function findById(id) {
  return (await db.read()).find((u) => u.id === id) || null;
}

export function createUser(email, password) {
  return db.update((users) => {
    if (users.some((u) => u.email === norm(email))) return { error: "exists" };
    const user = {
      id: `u_${crypto.randomUUID()}`,
      email: norm(email),
      passwordHash: hashPassword(password),
      profile: null,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    return { user };
  });
}

export async function checkLogin(email, password) {
  const user = await findByEmail(email);
  if (!user) return { error: "noaccount" };
  if (!user.passwordHash || !passwordMatches(password, user.passwordHash)) return { error: "wrongpassword" };
  return { user };
}

// Phone sign-in: find the user with this number, or create one.
export function findOrCreateByPhone(phone) {
  return db.update((users) => {
    let user = users.find((u) => u.phone === phone);
    const created = !user;
    if (!user) {
      user = { id: `u_${crypto.randomUUID()}`, phone, profile: null, createdAt: new Date().toISOString() };
      users.push(user);
    }
    return { user, created };
  });
}

export async function usernameTaken(username, exceptId) {
  if (RESERVED_USERNAMES.includes(username)) return true;
  return (await db.read()).some((u) => u.id !== exceptId && u.profile?.username === username);
}

export function saveProfile(id, profile) {
  return db.update((users) => {
    const user = users.find((u) => u.id === id);
    if (!user) return { error: "nouser" };
    if (RESERVED_USERNAMES.includes(profile.username) ||
        users.some((u) => u.id !== id && u.profile?.username === profile.username)) return { error: "taken" };
    user.profile = profile;
    return { user };
  });
}

export function saveSite(id, site) {
  return db.update((users) => {
    const user = users.find((u) => u.id === id);
    if (!user) return { error: "nouser" };
    user.site = site;
    return { user };
  });
}

export async function findByUsername(username) {
  return (await db.read()).find((u) => u.profile?.username === username) || null;
}
