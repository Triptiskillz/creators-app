import { currentUser } from "@/lib/session";
import { publicUser, saveSite } from "@/lib/users";

const COLORS = ["Purple", "Charcoal", "Orange", "Red"];
const FONTS = ["Geist", "Figtree", "DM Sans", "Urbanist"];

// PUT { color, font } → saves the website look (3g) on the logged-in user
export async function PUT(request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  const { color, font } = await request.json().catch(() => ({}));
  if (!COLORS.includes(color) || !FONTS.includes(font)) return Response.json({ error: "Pick a color and font from the list." }, { status: 400 });
  const res = await saveSite(user.id, { color, font });
  if (res.error) return Response.json({ error: "Please log in." }, { status: 401 });
  return Response.json({ user: publicUser(res.user) });
}
