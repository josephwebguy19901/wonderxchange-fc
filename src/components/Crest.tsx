import Image from "next/image";

/** Club crest (stars + shield). `size` is the height in pixels. */
export function Crest({ size = 40 }: { size?: number }) {
  return <Image src="/crest.png" alt="Wonderxchange FC crest" width={Math.round(size * 0.723)} height={size} priority />;
}

/** Full club logo. `light` = white lettering, for dark backgrounds. */
export function Logo({ size = 160, light = false }: { size?: number; light?: boolean }) {
  return (
    <Image
      src={light ? "/logo-light.png" : "/logo.png"}
      alt="Wonderxchange Football Club"
      width={Math.round(size * 0.879)}
      height={size}
      priority
    />
  );
}
