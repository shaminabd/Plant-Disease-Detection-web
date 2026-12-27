const PATHS = {
  scan: "M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M12 16.5V11M12 13.5c-2.6 0-4-1.5-4-4 2.6 0 4 1.5 4 4ZM12 12c0-2.3 1.3-3.8 4-3.8 0 2.3-1.3 3.8-4 3.8Z",
  history: "M3.5 12a8.5 8.5 0 1 0 2.7-6.2L3.5 8.3M3.5 4v4.3h4.3M12 7.5V12l3 2",
  account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.6-3.8 3.6-5.5 7.5-5.5s6.9 1.7 7.5 5.5",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.5 9h17M3.5 15h17M12 3c-5 5.5-5 12.5 0 18M12 3c5 5.5 5 12.5 0 18",
  camera: "M4 8.5a2 2 0 0 1 2-2h1.8L9.3 4h5.4l1.5 2.5H18a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8.5ZM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  image: "M5 4h14a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 5 4ZM3.5 16l4.5-4.5 4 4 2.5-2.5 6 5.5M15.5 9.5h.01",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  frame: "M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  hand: "M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2 6.5-5.5 6.5S6.5 19 5 15.5L3.8 13a1.5 1.5 0 0 1 2.6-1.4L8 14",
  check: "M4.5 12.5l5 5 10-11",
  alert: "M12 4 2.8 19.5h18.4L12 4ZM12 10v4M12 17h.01",
  shield: "M12 3 5 5.5V11c0 4.5 2.8 8 7 10 4.2-2 7-5.5 7-10V5.5L12 3ZM9 11.5l2.2 2.2 4-4.2",
  book: "M12 6.5C10 5 7.5 4.5 4 4.5v13.5c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4.5c-3.5 0-6 .5-8 2ZM12 6.5V20",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  up: "M7 11v9H4v-9h3ZM7 11l4-7.5a2 2 0 0 1 2.5 2.4L13 10h5.2a1.8 1.8 0 0 1 1.8 2.2l-1.4 6.3A2 2 0 0 1 16.7 20H7",
  down: "M7 13V4H4v9h3ZM7 13l4 7.5a2 2 0 0 0 2.5-2.4L13 14h5.2a1.8 1.8 0 0 0 1.8-2.2l-1.4-6.3A2 2 0 0 0 16.7 4H7",
  leaf: "M5 19c0-9 5-14 15-14 0 10-5 15-13 14M5 21c1-5 4-9 9-11",
  drop: "M12 3.5c3.5 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2-6 5.5-10Z",
  flask: "M9 3.5h6M10 3.5V10l-5 8a1.7 1.7 0 0 0 1.5 2.5h11A1.7 1.7 0 0 0 19 18l-5-8V3.5M7.5 15h9",
  layers: "M12 4 3.5 8.5 12 13l8.5-4.5L12 4ZM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5",
  arrow: "M5 12h14M13 6l6 6-6 6",
  back: "M19 12H5M11 6l-6 6 6 6",
  trash: "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5",
  logout: "M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14M10.5 12H20M16.5 8.5 20 12l-3.5 3.5",
} as const;
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
  );
}

export function Logo() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <rect width="34" height="34" rx="11" fill="#0E6B44" />
      <path d="M17 27V15" stroke="var(--lime)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M17 20c-5.5 0-8.5-3-8.5-8.5C14 11.5 17 14.5 17 20Z" fill="var(--lime)" />
      <path d="M17 16c0-5 2.8-8 8.5-8 0 5-2.8 8-8.5 8Z" fill="#fff" />
    </svg>
  );
}

export function Plant() {
  return (
    <svg className="plant" viewBox="0 0 320 300" aria-hidden="true">
      <g className="sway">
        <path d="M150 262C60 232 34 128 118 34c74 52 96 152 32 228Z" fill="#5FC07F" />
        <path d="M150 262C108 190 100 110 118 34c74 52 96 152 32 228Z" fill="#43A566" />
        <path d="M150 262C112 190 102 112 118 40M131 206l-52-30M118 158l-46-34M111 112l-30-26M131 206l38-44M118 158l42-46M111 112l26-34" fill="none" stroke="#D8F3C9" strokeWidth="3" strokeLinecap="round" opacity=".75" />
        <g><circle cx="88" cy="150" r="13" fill="#8A5A2B" /><circle cx="88" cy="150" r="20" fill="none" stroke="#F0C64A" strokeWidth="5" opacity=".8" /></g>
        <circle cx="146" cy="128" r="8" fill="#8A5A2B" /><circle cx="146" cy="128" r="13" fill="none" stroke="#F0C64A" strokeWidth="4" opacity=".8" />
        <circle cx="122" cy="196" r="6" fill="#8A5A2B" />
      </g>
      <g>
        <path d="M222 168c40-8 66 18 62 56-4 36-32 52-62 52s-58-16-62-52c-4-38 22-64 62-56Z" fill="#E8543A" />
        <path d="M222 168c40-8 66 18 62 56-4 36-32 52-62 52 34-24 40-76 0-108Z" fill="#CF4029" />
        <path d="M222 170c-14-2-28 4-34 14 12-2 20 0 26 6 2 6 6 10 10 14 2-6 6-10 12-14 8-4 16-4 24-2-8-12-22-20-38-18ZM222 172c0-12 4-20 12-26" fill="#2F8F55" stroke="#2F8F55" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M178 216c0-10 4-18 10-22" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".45" />
        <path d="M246 246c10-6 22-4 26 2-6 14-18 22-32 26-6-8-4-20 6-28Z" fill="#7B3A22" />
      </g>
    </svg>
  );
}
