import type { ItemKind } from "./store";
export type Deal = { code: string; on: ItemKind[]; title: string; body: string; off: number; cap: number; min: number; people?: number; first?: boolean; pay?: string; until: string; photo: string };
// These codes work at checkout. `off` is a percentage, `cap` the most it can take off in taka.
export const deals: Deal[] = [
  { code: "BKASHFLY", on: ["flight"], title: "8% off any flight", body: "When you pay with bKash.", off: 8, cap: 3000, min: 5000, pay: "bKash", until: "2027-03-31", photo: "wing" },
  { code: "FIRSTTRIP", on: ["flight", "hotel", "holiday"], title: "Your first trip, 5% less", body: "For anything you book the first time.", off: 5, cap: 2500, min: 3000, first: true, until: "2027-06-30", photo: "pokhara" },
  { code: "STAY12", on: ["hotel"], title: "12% off hotels", body: "Inside Bangladesh or abroad, on stays above ৳8,000.", off: 12, cap: 6000, min: 8000, until: "2027-02-28", photo: "beachres" },
  { code: "CARDEMI", on: ["flight", "holiday"], title: "6 months, no interest", body: "Flights and holidays above ৳30,000 on a credit card, with 3% off as well.", off: 3, cap: 5000, min: 30000, pay: "Card", until: "2027-04-30", photo: "swiss" },
  { code: "GROUP10", on: ["holiday"], title: "Bring the family", body: "10% off a holiday for four people or more.", off: 10, cap: 20000, min: 100000, people: 4, until: "2027-05-31", photo: "coxs" },
];
export const deal = (code: string) => deals.find((d) => d.code === code.trim().toUpperCase());
