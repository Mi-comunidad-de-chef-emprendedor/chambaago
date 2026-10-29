export default function Logo({ size = 36, text = true, light = false }) {
  const c = light ? "#fff" : "#0b5fff";
  return (<span className="logo" style={{ color: light ? "#fff" : "#0b2a6f" }}>
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill={c} />
      <path d="M24 9c-6.1 0-11 4.8-11 10.8 0 7.6 11 19.2 11 19.2s11-11.6 11-19.2C35 13.8 30.1 9 24 9z" fill={light ? "#0b5fff" : "#fff"} />
      <path d="M19.5 20.5l3.2 3.2 6-6.2" fill="none" stroke={light ? "#fff" : "#0b5fff"} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {text && <span className="logo-t">Chamba<b>aGo</b></span>}
  </span>);
}
