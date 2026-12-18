import { publicUser, saveProfile, usernameTaken } from "@/lib/users";
import { currentUser } from "@/lib/session";
import { nameError, usernameError } from "@/lib/validate";

const MAX_AVATAR = 1_500_000; // ~1 MB image as a data URL

// GET ?username=x → { available }  (live check while typing)
export async function GET(request) {
  const user = await currentUser();
  const username = new URL(request.url).searchParams.get("username") || "";
  if (usernameError(username)) return Response.json({ available: false });
  return Response.json({ available: !(await usernameTaken(username, user?.id)) });
}

// POST { first, last, username, avatar } → saves the profile on the logged-in user
export async function POST(request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Your session has ended. Please sign up or log in again." }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const errors = {
    first: nameError(body.first, "First name"),
    last: nameError(body.last, "Last name"),
    username: usernameError(body.username),
    avatar: !body.avatar ? "Please add a profile photo."
      : !/^data:image\/(png|jpe?g|webp);base64,/.test(body.avatar) || body.avatar.length > MAX_AVATAR ? "Please upload a JPG or PNG image under 5 MB." : undefined,
  };
  if (Object.values(errors).some(Boolean)) return Response.json({ errors }, { status: 400 });

  const res = await saveProfile(user.id, {
    first: body.first.trim(), last: body.last.trim(), username: body.username, avatar: body.avatar,
  });
  if (res.error === "taken") return Response.json({ errors: { username: "This username is already taken." } }, { status: 409 });
  if (res.error) return Response.json({ error: "Your session has ended. Please log in again." }, { status: 401 });
  return Response.json({ user: publicUser(res.user) });
}
