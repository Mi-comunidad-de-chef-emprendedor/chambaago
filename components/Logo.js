const LOGO_IMAGE = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1792562082692-jxpD2j1zFi3BNN6dKv9OmWyPxkHfGw.jpg";

export default function Logo({ className = "", withText = true, text = withText, size = 48, light = false } = {}) {
  return (
    <span className={`logo${light ? " logo-light" : ""}${className ? ` ${className}` : ""}`}>
      <img
        src={LOGO_IMAGE}
        alt={text ? "" : "Logo de CHAMBAAGO.COM"}
        aria-hidden={text ? "true" : undefined}
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
      {text && (
        <span className="logo-t">
          CHAMBA<span>AGO</span>
          <small>.com</small>
        </span>
      )}
    </span>
  );
}
