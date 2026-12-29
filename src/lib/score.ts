/* The visitor's own 5-Deal Test answers, kept in memory until they book. Nothing is stored or sent before that. */
let score = "";
export const saveScore = (s: string) => { score = s; };
export const readScore = () => score;
