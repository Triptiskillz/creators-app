import { clearMe } from "./useMe";

// Where to go after logging in or signing up:
//   no profile yet → finish the profile (then website → Home)
//   otherwise      → Home ("Landing Page for first time users")
export function afterLogin({ user }, router) {
  clearMe(); // load the newly logged-in user, not whoever was here before
  router.push(user.profile ? "/home" : "/onboarding/profile");
}
