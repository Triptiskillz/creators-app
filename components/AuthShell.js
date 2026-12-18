import LofiPage from "./LofiPage";

// The Figma auth screens show a centered card on top of a blurred
// lo-fi landing page. This component draws that background + card.
export default function AuthShell({ children, narrow = false }) {
  return (
    <div className="auth-bg">
      <div className="auth-bg-page" aria-hidden="true"><LofiPage /></div>
      <div className="auth-overlay">
        <div className={`auth-card${narrow ? " narrow" : ""}`}>{children}</div>
      </div>
    </div>
  );
}
