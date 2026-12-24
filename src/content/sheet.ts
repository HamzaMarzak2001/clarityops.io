/* The sample deal a visitor runs on the opening sheet. Names, addresses, tasks and gaps between dates are samples. No client's records. */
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

/* The working day n days before a date, so the sample deal's third task is due on the day you visit. */
export function workdayBefore(from: Date, n: number) {
  const d = workday(from, 0);
  for (let i = 0; i < n;) { d.setDate(d.getDate() - 1); if (d.getDay() !== 0 && d.getDay() !== 6) i++; }
  return d;
}

/* The rest of the sample team's deals. The deal on the opening sheet is always the first row above these. */
export type Row = { address: string; stage: number; task: string; who: string; /* working days from now */ in: number };
export const others: Row[] = [
  { address: "8959 Hollis Ct", stage: 4, task: "Send escrow papers", who: "Dana", in: 0 },
  { address: "5102 Vantage Ln", stage: 3, task: "Check title and liens", who: "Marcus", in: 0 },
  { address: "9407 Sycamore Rd", stage: 2, task: "Reply to the counter offer", who: "Priya", in: 1 },
  { address: "8209 Linden Ave", stage: 0, task: "Call the seller", who: "Luis", in: 1 },
  { address: "3482 Marisol Way", stage: 3, task: "Book the inspection", who: "Dana", in: 3 },
  { address: "9727 Bellmont Dr", stage: 4, task: "Confirm the closing date", who: "Marcus", in: 4 },
];
