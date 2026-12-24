/* Sample data only. No client's records, people or addresses. */
export const stages = ["Lead", "Contacted", "Negotiation", "Due diligence", "Under contract"] as const;
export type Deal = { id: string; address: string; stage: number; task: string; who: string; due: string; today?: boolean };

export const deals: Deal[] = [
  { id: "hollis", address: "8959 Hollis Ct", stage: 4, task: "Send signed escrow papers", who: "Dana", due: "Today", today: true },
  { id: "vantage", address: "5102 Vantage Ln", stage: 3, task: "Check title and liens", who: "Marcus", due: "Today", today: true },
  { id: "sycamore", address: "9407 Sycamore Rd", stage: 2, task: "Reply to the counter offer", who: "Priya", due: "Tomorrow" },
  { id: "marisol", address: "3482 Marisol Way", stage: 3, task: "Book the inspection", who: "Dana", due: "Friday" },
  { id: "halden", address: "4973 Halden St", stage: 1, task: "Call the seller back", who: "Luis", due: "Today", today: true },
  { id: "bellmont", address: "9727 Bellmont Dr", stage: 4, task: "Confirm the closing date", who: "Marcus", due: "Monday" },
  { id: "linden", address: "8209 Linden Ave", stage: 0, task: "First call with the seller", who: "Luis", due: "Tomorrow" },
];
