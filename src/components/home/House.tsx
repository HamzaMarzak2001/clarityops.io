import { type HouseSpec, houseFaces, poly } from "@/lib/iso";

export function House({ spec, s = 10 }: { spec: HouseSpec; s?: number }) {
  return <>{houseFaces(spec).map((f, i) => <polygon key={i} className={`hf hf-${f.k}`} points={poly(f.pts, s)} />)}</>;
}
