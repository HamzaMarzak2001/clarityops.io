/* An ink drawing on the page. Drawn in code from a photo, see scripts/house. */
export function Art({ name, sizes, alt = "", w, h, wide, className }: { name: string; wide: [number, number]; w: number; h: number; sizes: string; alt?: string; className?: string }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img className={className} src={`/house/${name}-${wide[0]}.avif`} srcSet={`/house/${name}-${wide[1]}.avif ${wide[1]}w, /house/${name}-${wide[0]}.avif ${wide[0]}w`} sizes={sizes} width={w} height={h} alt={alt} loading="lazy" decoding="async" draggable={false} />
  );
}
