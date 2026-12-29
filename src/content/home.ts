/* Every word on the home page except the form and the questions. Kept in one place so they are easy to change. */
export const hero = {
  who: "For US teams that buy houses off-market",
  lines: ["Every open deal", "has a next step."],
  accent: "In 7 days.",
  text: "We go through every deal your team has open and give each one a next step, a person and a date. Not happy after the first week? You get your deposit back.",
  cta: "Book the 5-Deal Test",
  fine: "Free 30-minute call on your real deals. You keep the results.",
};

/* Sample data only. No client's records, people or addresses. */
export type Row = { address: string; before: [string, string, string]; after: [string, string, string] };
/* In the order the houses stand on the street. */
export const board: Row[] = [
  { address: "5102 Vantage Ln", before: ["", "Dana?", ""], after: ["Send signed escrow papers", "Dana", "Today"] },
  { address: "8959 Hollis Ct", before: ["Waiting on title?", "", ""], after: ["Ask title for the report", "Marcus", "Today"] },
  { address: "9407 Sycamore Rd", before: ["Counter offer", "Priya", ""], after: ["Reply to the counter offer", "Priya", "Tomorrow"] },
  { address: "3482 Marisol Way", before: ["", "", ""], after: ["Book the inspection", "Dana", "Thursday"] },
  { address: "4973 Halden St", before: ["Call seller back", "", ""], after: ["Call the seller back", "Luis", "Friday"] },
];

export const problem = {
  title: "Your CRM holds the leads.",
  accent: "Who runs the deals?",
  lines: ["The title report is in someone’s inbox.", "The same document gets ordered twice.", "A seller says “call me in March” and nobody does."],
  close: "So you keep asking, and your team keeps looking.",
};

export const test = {
  title: "Pick one open deal. Answer without asking anyone.",
  questions: ["What is the next step?", "Who is doing it?", "By what date?", "Where is the latest document?", "Who spoke to the seller last?"],
  yes: "I know",
  no: "I’d have to ask",
};

export const steps = [
  { when: "Day 7", title: "Every open deal has a next step.", text: "We call it Rescue Week. We go through every open deal with you. Each one gets a next step, a person and a date, and you get a list of what was stuck.", promise: "Not happy after week one? You get your deposit back." },
  { when: "Day 14", title: "Your “not now” sellers have a callback date.", text: "You already paid for those leads. We put up to 100 of them in order, each with a date, a person and a first message ready.", promise: "Nothing goes out without your OK." },
  { when: "Day 30", title: "The full system is running.", text: "One page shows every deal. New deals set up their own folder and first tasks, and calls land on the right deal. It sits next to the CRM you already use, and we train your team live.", promise: "Not running by day 30? We keep working at no extra cost, and your monthly fee does not start." },
  { when: "Daily", title: "Every stuck deal is on one list.", text: "The Daily Deal Check finds what is late or has gone quiet and prepares the message to get it moving. Your team reads it and presses send.", promise: "Cancel any month. Everything stays in your accounts." },
];

/* Sample data only. */
export const check = {
  deal: "8959 Hollis Ct",
  why: "Title company quiet for 6 days",
  message: "Hi, could you send the title report for 8959 Hollis Ct, or tell me when to expect it? Thank you, Marcus",
  note: "Shown with sample data.",
};

export const calc = {
  title: "How much did your “not now” sellers cost you?",
  text: "They answered once, the timing was wrong, and nobody called again. You paid for every one of them.",
  result: "already spent on sellers who said “not now”",
  fine: "This is your own count times your own lead cost. It is not a forecast of what calling them back will bring.",
};

export const diy = {
  title: "AI can build you a board this afternoon.",
  accent: "It won’t run your deals.",
  text: "Build one, it will look great. Then the title company goes quiet for six days, and the board just sits there. Noticing, chasing and fixing it when it breaks is the part we do.",
  rows: [
    ["You ask the team where a deal stands", "You open one page and see it"],
    ["The title company goes quiet and you find out days later", "It goes on the list, with the follow-up ready to send"],
    ["Tasks are assigned once and forgotten", "Each person gets their own list every morning"],
    ["Someone makes the folder and types in the property facts", "A new deal sets itself up"],
  ],
};

export const count = {
  title: "We count it, so you can check us.",
  text: "On day 1, day 7, day 30, and every month after.",
  items: ["Open deals with a next step, a person and a date", "Seller callbacks that were missed", "Deals that have not moved for five days"],
};

export const fit = {
  yes: { title: "This is for you if", items: ["You buy houses off-market in the US", "You are 3 to 15 people", "You already pay for leads and have several deals open"] },
  no: { title: "It is not if", items: ["You work alone or are looking for your first deals", "You want someone to find leads, text or cold call", "You want a template"] },
};

export const founder = {
  title: "I lead every setup myself.",
  accent: "So I take two new teams a month.",
  text: "I’m Hamza Marzak, founder of ClarityOps. I built the first version for an investment team in Los Angeles. They already paid for a CRM and still lost track of the work after the lead came in.",
  offer: "The first two teams pay a lower setup price. In return, we publish the results with your name.",
};
