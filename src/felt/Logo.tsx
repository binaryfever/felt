type LogoKind = "lockup-horizontal" | "lockup-stacked" | "symbol" | "symbol-small" | "wordmark";
type LogoColor = "primary" | "black" | "white" | "pink" | "ink" | "blobpink";

const files: Record<string, string> = {
  "lockup-horizontal-primary": "felt-lockup-horizontal-primary.svg",
  "lockup-horizontal-black": "felt-lockup-horizontal-black.svg",
  "lockup-horizontal-white": "felt-lockup-horizontal-white.svg",
  "lockup-horizontal-pink": "felt-lockup-horizontal-pink.svg",
  "lockup-horizontal-ink": "felt-lockup-horizontal-ink.svg",
  "lockup-horizontal-blobpink": "felt-lockup-horizontal-blobpink.svg",
  "lockup-stacked-primary": "felt-lockup-stacked-primary.svg",
  "lockup-stacked-black": "felt-lockup-stacked-black.svg",
  "lockup-stacked-white": "felt-lockup-stacked-white.svg",
  "lockup-stacked-pink": "felt-lockup-stacked-pink.svg",
  "lockup-stacked-ink": "felt-lockup-stacked-ink.svg",
  "lockup-stacked-blobpink": "felt-lockup-stacked-blobpink.svg",
  "symbol-black": "felt-symbol-black.svg",
  "symbol-white": "felt-symbol-white.svg",
  "symbol-pink": "felt-symbol-pink.svg",
  "symbol-ink": "felt-symbol-ink.svg",
  "symbol-blobpink": "felt-symbol-blobpink.svg",
  "symbol-small-black": "felt-symbol-small-black.svg",
  "symbol-small-white": "felt-symbol-small-white.svg",
  "symbol-small-pink": "felt-symbol-small-pink.svg",
  "symbol-small-ink": "felt-symbol-small-ink.svg",
  "symbol-small-blobpink": "felt-symbol-small-blobpink.svg",
  "wordmark-black": "felt-wordmark-black.svg",
  "wordmark-white": "felt-wordmark-white.svg",
  "wordmark-pink": "felt-wordmark-pink.svg",
  "wordmark-ink": "felt-wordmark-ink.svg",
  "wordmark-blobpink": "felt-wordmark-blobpink.svg",
};

export function FeltLogo({
  kind = "lockup-horizontal",
  color = "primary",
  height = 32,
  alt = "felt",
}: {
  kind?: LogoKind;
  color?: LogoColor;
  height?: number;
  alt?: string;
}) {
  const resolvedKind = kind === "symbol" && height <= 24 ? "symbol-small" : kind;
  const resolvedColor =
    resolvedKind === "symbol" || resolvedKind === "symbol-small" || resolvedKind === "wordmark"
      ? color === "primary"
        ? "pink"
        : color
      : color;
  const file = files[`${resolvedKind}-${resolvedColor}`];
  return (
    <img
      className="felt-logo"
      src={`${import.meta.env.BASE_URL}svg/${file}`}
      alt={alt}
      height={height}
      style={{ height }}
    />
  );
}
