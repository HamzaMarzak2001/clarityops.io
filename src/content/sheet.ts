/* The sample deal a visitor runs on the opening sheet. Names, tasks and gaps between dates are samples. */
export const stages = ["Lead", "Contacted", "Negotiation", "Due diligence", "Under contract", "Closed"] as const;

export type Task = { t: string; who: string; /* working days after the deal opens */ in: number; /* the stage the deal reaches once this and everything above it is done */ to: number; file?: string };

export const tasks: Task[] = [
  { t: "Call the seller", who: "Luis", in: 0, to: 1, file: "Call notes" },
  { t: "Send the offer", who: "Priya", in: 2, to: 2, file: "Offer" },
  { t: "Order the title report", who: "Marcus", in: 3, to: 3, file: "Title report" },
  { t: "Book the inspection", who: "Dana", in: 5, to: 3, file: "Inspection" },
  { t: "Send escrow papers", who: "Dana", in: 8, to: 4, file: "Escrow papers" },
  { t: "Confirm the closing date", who: "Marcus", in: 12, to: 5, file: "Closing statement" },
];

export const example = "4973 Halden St";

export function workday(from: Date, n: number) {
  const d = new Date(from);
  d.setHours(12, 0, 0, 0);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  for (let i = 0; i < n;) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) i++; }
  return d;
}
