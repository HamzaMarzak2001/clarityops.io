/* A small isometric drawing kit. Everything on the home page's street is drawn from these few numbers, so there are no image files. */
export type P3 = [number, number, number];
const C = Math.cos(Math.PI / 6);
const r1 = (n: number) => Math.round(n * 10) / 10;

export const iso = ([x, y, z]: P3, s = 10): [number, number] => [r1((x - y) * C * s), r1(((x + y) / 2 - z) * s)];
export const poly = (pts: P3[], s = 10) => pts.map((p) => iso(p, s).join(",")).join(" ");

export type HouseSpec = { x: number; y: number; along: number; across: number; h: number; r: number; axis: "x" | "y"; chimney?: boolean };
export type Face = { k: "back" | "eave" | "gable" | "roof" | "win" | "door" | "stack" | "stackTop"; pts: P3[] };

/* a runs along the ridge, b runs across it. The two walls that face the viewer are at the far end of a and of b. */
export function houseFaces(o: HouseSpec): Face[] {
  const { x, y, along: A, across: B, h, r, axis } = o;
  const p = (a: number, b: number, z: number): P3 => (axis === "x" ? [x + a, y + b, z] : [x + b, y + a, z]);
  const e = 0.45;
  const drop = (r / (B / 2)) * e;
  const pane = (side: "eave" | "gable", from: number, w: number, z: number, t: number): P3[] =>
    side === "eave" ? [p(from, B, z), p(from + w, B, z), p(from + w, B, z + t), p(from, B, z + t)] : [p(A, from, z), p(A, from + w, z), p(A, from + w, z + t), p(A, from, z + t)];
  const f: Face[] = [
    { k: "eave", pts: [p(0, B, 0), p(A, B, 0), p(A, B, h), p(0, B, h)] },
    { k: "gable", pts: [p(A, 0, 0), p(A, B, 0), p(A, B, h), p(A, B / 2, h + r), p(A, 0, h)] },
    { k: "door", pts: pane("eave", A * 0.44, 1.1, 0, 2.1) },
    { k: "win", pts: pane("eave", A * 0.12, 1.5, 1.05, 1.15) },
    { k: "win", pts: pane("eave", A * 0.7, 1.5, 1.05, 1.15) },
    { k: "win", pts: pane("gable", B / 2 - 0.8, 1.6, 1.05, 1.15) },
    { k: "back", pts: [p(-e, -e, h - drop), p(A + e, -e, h - drop), p(A + e, B / 2, h + r), p(-e, B / 2, h + r)] },
    { k: "roof", pts: [p(-e, B + e, h - drop), p(A + e, B + e, h - drop), p(A + e, B / 2, h + r), p(-e, B / 2, h + r)] },
  ];
  if (o.chimney) {
    const a = A * 0.22, b = B * 0.62, w = 0.8, z0 = h + r * 0.55, z1 = h + r + 0.9;
    f.push(
      { k: "stack", pts: [p(a, b + w, z0 - 0.35), p(a + w, b + w, z0 - 0.35), p(a + w, b + w, z1), p(a, b + w, z1)] },
      { k: "stack", pts: [p(a + w, b, z0 + 0.2), p(a + w, b + w, z0 - 0.35), p(a + w, b + w, z1), p(a + w, b, z1)] },
      { k: "stackTop", pts: [p(a, b, z1), p(a + w, b, z1), p(a + w, b + w, z1), p(a, b + w, z1)] },
    );
  }
  return f;
}
