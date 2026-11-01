const LOGO_IMAGE = "/chambaago-logo.svg";

export default function Logo({ className = "", withText = true, text = withText, size = 48, light = false } = {}) {
  return (
    <span className={`logo${light ? " logo-light" : ""}${className ? ` ${className}` : ""}`}>
      <img
        src={LOGO_IMAGE}
        alt={text ? "" : "Logo de CHAMBAAGO.COM"}
        aria-hidden={text ? "true" : undefined}
        width={size}
        height={size}
        loading="eager"
        decoding="async"
        style={{ width: size, height: size, objectFit: "contain" }}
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
