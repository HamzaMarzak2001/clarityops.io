/* Every word on the home page except the form (Contact.tsx) and the questions (Faq.tsx).
   Source: the client version of the offer in Notion, 31 December 2026. Change the offer here. */

/* The price is not on the page. To show it, fill this in, for example "$2,000 to set up, then $500 a month." */
export const price = "";

export const hero = {
  title: ["No seller forgotten.", "No deal stuck."],
  text: "For US companies that buy houses directly from owners. We make sure somebody follows up on every open deal and every seller you promised to call back.",
  who: "For US companies that buy houses directly from owners.",
  what: "We make sure somebody follows up on every open deal and every seller you promised to call back.",
  cta: "Book the 5-Deal Test",
  fine: "Free 30-minute call. You don’t need to know anything about AI.",
};

/* The two notes on the opening picture. Both lines are from the table below. */
export const split = {
  before: ["Today", "A seller says “call me in the spring” and nobody does."],
  after: ["With us", "The callback has a date and a person."],
};

export const change = {
  title: "What changes for you",
  before: "Today",
  after: "With us",
  rows: [
    ["You ask the team where a deal stands.", "You open one page and see it."],
    ["The title company goes quiet. You find out days later.", "It is on the list the next morning, with a follow-up ready."],
    ["A seller says “call me in the spring” and nobody does.", "The callback has a date and a person."],
    ["You give out a task once and it is forgotten.", "Your team gets one short list every morning."],
  ],
};

export const steps = [
  { when: "Day 7", title: "Every open deal is sorted.", text: "Each one has a next step, a person and a date. We go through them with you on one 90-minute call." },
  { when: "Day 14", title: "Your “not now” sellers are back on the list.", text: "Up to 100 sellers who told you “not now” have a callback date, a person and a first message ready." },
  { when: "Day 30", title: "The full system is running.", text: "It sits next to the CRM you already use, and your team is trained. We do the setup." },
  { when: "Every morning", title: "Anything late or quiet gets found.", text: "The follow-up is ready. Your team reads it, changes it if they want, and presses send." },
];

/* The opening picture. Sample data only: no client's records, people or addresses. */
export const leads = {
  before: "Today",
  after: "With us, one short list",
  note: "Example with sample data",
  rows: [
    { from: "Seller on Halden St, 4:52 PM", deal: "4973 Halden St", step: "Call the seller back", who: "Luis", when: "Monday" },
    { from: "“Call me after the holidays.”", deal: "8959 Hollis Ct", step: "Call, as promised", who: "Marcus", when: "Tuesday" },
    { from: "3482 Marisol | wants offer | ???", deal: "3482 Marisol Way", step: "Send the offer", who: "Dana", when: "Thursday" },
  ],
};

export const proof = {
  title: "The risk is ours.",
  promises: [
    ["Not happy on day 7?", "You get your first payment back and we stop there."],
    ["Not running by day 30?", "We keep working at no extra cost, and the monthly fee does not start."],
    ["Want to stop after any step?", "Stop. You keep what is done and owe nothing more."],
    ["Want to leave later?", "Cancel any month. Everything stays in your accounts."],
  ],
  countTitle: "And you can check us. We count three things on day 1, day 7, day 30 and every month:",
  counts: ["Open deals with a next step, a person and a date", "Seller callbacks that were missed", "Deals that have not moved for five days"],
};

export const founder = {
  title: "I’m Hamza. I lead every setup myself.",
  text: "I built the first version for an investment team in Los Angeles. They already paid for a CRM and still lost track of the work after the lead came in. I take two new companies a month.",
  not: "This is not for you if you work alone, are looking for your first deals, or want someone to find leads, cold text or cold call.",
};

export const book = {
  title: "Start with five deals.",
  text: "A free 30-minute call with Hamza. We take five of your real deals and ask five questions about each.",
  points: [["Answer a few questions", "about your company. It takes a minute."], ["Pick a time", "for the call."], ["Keep the results", "either way."]],
};
