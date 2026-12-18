// Simple inline icons (no icon library needed)
const s = { width: 16, height: 16, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
const I = (size, children, extra = {}) => (<svg viewBox="0 0 24 24" {...s} width={size} height={size} {...extra}>{children}</svg>);

export const ArrowLeft = ({ size = 16 }) => I(size, <path d="M19 12H5M12 19l-7-7 7-7" />);
export const ArrowUpRight = ({ size = 14 }) => I(size, <path d="M7 17 17 7M8 7h9v9" />);
export const Eye = () => I(16, <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>);
export const EyeOff = () => I(16, <path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />);
export const Phone = ({ size = 13 }) => I(size, <><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M11 18h2" /></>);
export const Mail = ({ size = 13 }) => I(size, <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>);
export const User = () => I(26, <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>, { stroke: "#6b6b73" });
export const Calendar = ({ size = 14 }) => I(size, <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>);
export const Chevron = ({ size = 14 }) => I(size, <path d="m9 6 6 6-6 6" />);
export const ChevronLeft = ({ size = 14 }) => I(size, <path d="m15 6-6 6 6 6" />);
export const ChevronDown = ({ size = 12 }) => I(size, <path d="m6 9 6 6 6-6" />);
export const ChevronUp = ({ size = 12 }) => I(size, <path d="m6 15 6-6 6 6" />);
export const Bell = ({ size = 14 }) => I(size, <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />);
export const Check = ({ size = 14 }) => I(size, <path d="m5 12 5 5L20 7" />);
export const X = ({ size = 14 }) => I(size, <path d="M18 6 6 18M6 6l12 12" />);
export const Plus = ({ size = 14 }) => I(size, <path d="M12 5v14M5 12h14" />);
export const Globe = ({ size = 14 }) => I(size, <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>);
export const Shield = ({ size = 14 }) => I(size, <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />);
export const Clock = ({ size = 12 }) => I(size, <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const Video = ({ size = 13 }) => I(size, <><rect x="2" y="6" width="14" height="12" rx="2" /><path d="m16 10 6-3v10l-6-3" /></>);
export const PhoneCall = ({ size = 13 }) => I(size, <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />);
export const Dots = ({ size = 16 }) => I(size, <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>);
export const Trend = ({ size = 16 }) => I(size, <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />);
export const Broadcast = ({ size = 14 }) => I(size, <><circle cx="12" cy="12" r="2" /><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5" /></>);
export const Sparkle = ({ size = 16 }) => I(size, <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />);
export const Warning = ({ size = 14 }) => I(size, <><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4M12 17h.01" /></>);
export const Wallet = ({ size = 14 }) => I(size, <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18" /></>);
export const Link2 = ({ size = 14 }) => I(size, <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />);
export const Image = ({ size = 14 }) => I(size, <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 17-5-5-9 8" /></>);
export const Card = ({ size = 14 }) => I(size, <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></>);
export const Send = ({ size = 12 }) => I(size, <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />);
export const Dollar = ({ size = 14 }) => I(size, <><circle cx="12" cy="12" r="9" /><path d="M14.5 9a2.5 2 0 0 0-2.5-1.5c-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2A2.5 2 0 0 1 9.5 15M12 6v1.5M12 16.5V18" /></>);
export const Message = ({ size = 14 }) => I(size, <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />);
export const Refresh = ({ size = 14 }) => I(size, <path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4" />);
export const Trash = ({ size = 14 }) => I(size, <path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" />);

// Sidebar icons
export const Home = () => I(16, <path d="M3 11 12 4l9 7v9H4z M9 20v-6h6v6" />);
export const Chart = () => I(16, <path d="M4 20V10M10 20V4M16 20v-7M3 20h18" />);
export const Handshake = () => I(16, <path d="m11 17 2 2a1.5 1.5 0 0 0 2-2m-2-2 2.5 2.5a1.5 1.5 0 0 0 2-2l-3-3m-7 1 3 3a1.5 1.5 0 0 0 2-2M2 12l4-4 3 1 3-2 3 1 3-1 4 4-3 3" />);
export const Bolt = () => I(16, <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />);
export const Photos = () => I(16, <><rect x="3" y="5" width="16" height="14" rx="2" /><path d="M7 3h12a2 2 0 0 1 2 2v10M3 15l4-4 5 5 3-3 4 4" /></>);
export const Book = () => I(16, <path d="M3 5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H3zM21 5a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v15a2 2 0 0 1 2-2h7z" />);

export const Google = () => (
  <svg width="16" height="16" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
);
export const Apple = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 4.9c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>
);
export const LogOut = ({ size = 14 }) => I(size, <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>);
export const UserSm = ({ size = 14 }) => I(size, <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>);
