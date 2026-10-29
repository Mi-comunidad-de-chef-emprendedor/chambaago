
'use client';

const LOGO_IMAGE = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1792562082692-jxpD2j1zFi3BNN6dKv9OmWyPxkHfGw.jpg";

export default function Logo({ className = "", withText = true, text = withText, size = 48, light = false }) {
  return (
    <span className={`logo ${className}`}>
      <img
        src={LOGO_IMAGE}
        alt="Logo de ChambaaGo"
        width={size}
        height={size}
        style={{ width: size, height: size, objectFit: "cover", objectPosition: "50% 35%", borderRadius: 12 }}
      />
      {text && <span className="logo-t" style={{ color: light ? "#fff" : undefined }}>CHAMBA<span>AGO</span><small>Servicios con confianza</small></span>}
    </span>
  );
}

