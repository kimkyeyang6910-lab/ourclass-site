const base = (size, sw = 2) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
});

export const ChevronDown = ({ size = 20, className }) => (
  <svg {...base(size)} className={className}><path d="M6 9l6 6 6-6" /></svg>
);
export const ChevronUp = ({ size = 20, className }) => (
  <svg {...base(size)} className={className}><path d="M6 15l6-6 6 6" /></svg>
);
export const ChevronRight = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}><path d="M9 6l6 6-6 6" /></svg>
);
export const ArrowRight = ({ size = 20, className }) => (
  <svg {...base(size)} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Check = ({ size = 16, className, sw = 2.4, style }) => (
  <svg {...base(size, sw)} className={className} style={style}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const Plus = ({ size = 12, className }) => (
  <svg {...base(size)} className={className}><path d="M12 5v14M5 12h14" /></svg>
);
export const Share = ({ size = 16, className }) => (
  <svg {...base(size)} className={className}>
    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
    <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </svg>
);
export const Menu = ({ size = 24, className }) => (
  <svg {...base(size, 1.8)} className={className}><path d="M4 6h16M4 12h16M4 18h16" /></svg>
);
export const Close = ({ size = 24, className }) => (
  <svg {...base(size, 1.8)} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const School = ({ size = 16, className }) => (
  <svg {...base(size, 2)} className={className}>
    <path d="M3 21h18M5 21V10l7-5 7 5v11" /><path d="M10 21v-5h4v5" /><path d="M9 11h.01M15 11h.01" />
  </svg>
);
export const Building = ({ size = 40, className }) => (
  <svg {...base(size, 1.6)} className={className}>
    <path d="M3 21h18" /><path d="M5 21V9l7-5 7 5v12" /><path d="M9 21v-6h6v6" /><path d="M12 4V1.5l3 1-3 1" />
    <path d="M8 11h2M14 11h2" />
  </svg>
);
export const Docs = ({ size = 40, className }) => (
  <svg {...base(size, 1.6)} className={className}>
    <rect x="4" y="3" width="11" height="15" rx="1" /><path d="M9 21h11V7" /><path d="M7 7h5M7 10h5M7 13h3" />
  </svg>
);
export const Phone = ({ size = 18, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  </svg>
);
export const Chat = ({ size = 18, className }) => (
  <svg {...base(size)} className={className}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
);
export const Clock = ({ size = 14, className }) => (
  <svg {...base(size, 1.6)} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const Paperclip = ({ size = 20, className }) => (
  <svg {...base(size, 1.6)} className={className}><path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7" /></svg>
);
export const Smile = ({ size = 20, className }) => (
  <svg {...base(size, 1.6)} className={className}><circle cx="12" cy="12" r="9" /><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01" /></svg>
);
export const Send = ({ size = 20, className }) => (
  <svg {...base(size, 1.6)} className={className}><path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" /></svg>
);
export const Back = ({ size = 20, className }) => (
  <svg {...base(size, 2)} className={className}><path d="M15 5l-7 7 7 7" /></svg>
);
export const Trash = ({ size = 16, className }) => (
  <svg {...base(size, 1.8)} className={className}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
);
export const Poll = ({ size = 20, className }) => (
  <svg {...base(size, 1.8)} className={className}><path d="M4 20h16" /><rect x="5" y="11" width="3.5" height="6" rx="1" /><rect x="10.25" y="5" width="3.5" height="12" rx="1" /><rect x="15.5" y="8" width="3.5" height="9" rx="1" /></svg>
);
export const FileIcon = ({ size = 20, className }) => (
  <svg {...base(size, 1.6)} className={className}><path d="M14 3H6v18h12V7z" /><path d="M14 3v4h4" /></svg>
);
export const Bell = ({ size = 20, className, off }) => (
  <svg {...base(size, 1.8)} className={className}>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);
export const Users = ({ size = 20, className }) => (
  <svg {...base(size, 1.8)} className={className}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6" /></svg>
);
export const Download =({ size = 16, className }) => (
  <svg {...base(size, 1.8)} className={className}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
);

/* store marks drawn as simple neutral shapes */
export const PlayMark = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
    <path d="M3 2l9 8-9 8z" fill="#2fbf71" />
    <path d="M3 2l12 6.5-3 1.5z" fill="#3aa0f5" />
    <path d="M3 18l12-6.5-3-1.5z" fill="#f0533c" />
    <path d="M15 8.5l2.6 1.5L15 11.5 12 10z" fill="#ffc531" />
  </svg>
);
export const AppleMark = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 6.2c1-.1 2.3-.9 3.3-.8 1.1.1 2 .6 2.6 1.4-2.3 1.4-1.9 4.7.5 5.6-.5 1.4-1.6 3.4-2.8 3.6-.9.1-1.3-.5-2.4-.5-1.2 0-1.6.6-2.5.6-1.4 0-3.6-3.5-3.6-6.6 0-2.4 1.6-3.8 3.1-3.8.9 0 1.6.6 1.8.5z" fill="#8e8e8e" />
    <path d="M10.2 5.2c0-1.3 1.1-2.6 2.4-2.7.1 1.4-1.1 2.7-2.4 2.7z" fill="#8e8e8e" />
  </svg>
);
export const QuoteMark = ({ className }) => (
  <svg viewBox="0 0 44 34" className={className} aria-hidden="true">
    <path fill="currentColor" d="M10 34C4 34 0 29.6 0 23.4 0 13 7.4 4 17 0l2 3.6C13 7 10.6 11 10.4 14.6c5.2.4 8.8 4.2 8.8 9.4 0 5.7-4 10-9.2 10zm24 0c-6 0-10-4.4-10-10.6C24 13 31.4 4 41 0l2 3.6C37 7 34.6 11 34.4 14.6c5.2.4 8.8 4.2 8.8 9.4 0 5.7-4 10-9.2 10z" />
  </svg>
);
