// Runs once when the server starts. Booking slots, "Today" and the times saved for
// requests use the server's clock, and Vercel's servers run on UTC — so set the
// creators' time zone (IST) here. Change it with the APP_TIMEZONE environment variable.
export function register() {
  process.env.TZ = process.env.APP_TIMEZONE || "Asia/Kolkata";
}
