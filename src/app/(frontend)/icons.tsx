const paths: Record<string, React.ReactNode> = {
  logo: <><path d="M20 9a8 8 0 0 0-13-3L4 9m0 0V4m0 5h5M4 15a8 8 0 0 0 13 3l3-3m0 0v5m0-5h-5"/><path d="m13 7-4 6h4l-2 4 5-6h-4z" fill="currentColor" strokeWidth=".7"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 4.5 4.5"/></>,
  heart: <path d="M20.8 8.5c0 4.4-8.8 9.6-8.8 9.6S3.2 12.9 3.2 8.5a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z"/>,
  message: <path d="M20.5 11.5a8 8 0 0 1-8.5 8 10 10 0 0 1-3.5-.6l-5 1.1 1.2-4A7.6 7.6 0 0 1 3.5 11.5a8.5 8 0 0 1 17 0ZM8 11.5h.1m3.9 0h.1m3.9 0h.1"/>,
  bag: <><path d="M5 8h14l1.2 12H3.8L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
  user: <><circle cx="12" cy="8" r="3.1"/><path d="M5 20v-1.4c0-2.5 3.2-4.6 7-4.6s7 2.1 7 4.6V20"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  chevron: <path d="m9 10 3 3 3-3"/>,
  pin: <><path d="M19 10c0 4-7 10-7 10S5 14 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  spark: <path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z"/>,
  run: <><circle cx="15.5" cy="4.8" r="2"/><path d="m7 10 3-3 4 1 2.5 4 3 .5M14 8l-3 6 4 2 1 4m-5-6-3 4H4"/></>,
  racket: <><ellipse cx="14.5" cy="9" rx="5" ry="6" transform="rotate(35 14.5 9)"/><path d="m10.5 14-5 7m1-2-2-1m8-13 5 7m-7-4 5 7m-5-2 8-5"/></>,
  bike: <><circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="m5.5 16 4-7 3.5 7h-7.5m7.5 0 3-8h3m-3 0 2.5 8M8 9h4"/></>,
  mountain: <path d="m2 19 7-12 4 6 3-9 6 15H2Zm4.5-7L9 13l2.5-2m2.5-2 2 1 2-1"/>,
  weights: <path d="M8 12h8M5 7h3v10H5zm11 0h3v10h-3zM2 10h3v4H2zm17 0h3v4h-3z"/>,
  ball: <><circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.5 4h-5L8 11l4-3Zm0 0V3M8 11l-4-2m5.5 6L7 19m7.5-4L17 19m-1-8 4-2"/></>,
  waves: <path d="M2 7c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 12c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 17c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>,
  grid: <path d="M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z"/>,
  shield: <><path d="m12 3 8 3v5c0 5-4.2 8-8 10-3.8-2-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.3 2.3 4.7-4.7"/></>,
  box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 18V12m-8-4.5 8 4.5 8-4.5M8 5.3l8 4.5"/><path d="M16 10v3"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  image: <><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m4 18 5-5 4 4 3-4 5 5"/></>,
  sliders: <path d="M3 6h18M3 12h18M3 18h18M8 4v4m8 2v4m-6 2v4"/>,
}

export default function Icon({ name, size = 22, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>{paths[name]}</svg>
}
