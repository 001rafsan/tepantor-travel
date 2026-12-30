export type Job = "Employee" | "Business owner" | "Student" | "Homemaker or retired";
export const jobs: Job[] = ["Employee", "Business owner", "Student", "Homemaker or retired"];
export type Visa = { slug: string; country: string; photo: string; type: "On arrival" | "Online visa" | "Sticker visa"; days: string; stay: string; fee: number; service: number; note: string; extra?: string[]; interview?: boolean };
/**
 * Sample visa sheet. Rules and fees change often: check every row against the embassy list before launch,
 * and again each month after that.
 */
export const visas: Visa[] = [
  { slug: "nepal", country: "Nepal", photo: "ktm", type: "On arrival", days: "On landing", stay: "15 to 90 days", fee: 0, service: 500, note: "You fill in a form at the airport. We send it to you ready to print." },
  { slug: "maldives", country: "Maldives", photo: "maldives", type: "On arrival", days: "On landing", stay: "30 days", fee: 0, service: 500, note: "Carry a hotel booking and a return ticket. Fill in the traveller declaration before you fly." },
  { slug: "bhutan", country: "Bhutan", photo: "bhutan", type: "On arrival", days: "On landing", stay: "Up to 14 days", fee: 0, service: 1500, note: "A daily government fee applies. We add it to the quote so nothing surprises you at Paro." },
  { slug: "thailand", country: "Thailand", photo: "bkk", type: "Online visa", days: "7 to 15 working days", stay: "Up to 60 days", fee: 5200, service: 1500, note: "Applied for online. No visit to the embassy." },
  { slug: "malaysia", country: "Malaysia", photo: "kul", type: "Online visa", days: "5 to 7 working days", stay: "30 days", fee: 3900, service: 1200, note: "The visa arrives by email. Print it and carry it with you." },
  { slug: "singapore", country: "Singapore", photo: "sin", type: "Online visa", days: "4 to 7 working days", stay: "Up to 30 days", fee: 2800, service: 1500, note: "Handed in by an authorised agent.", extra: ["Letter of introduction (Form V39A)"] },
  { slug: "uae", country: "United Arab Emirates", photo: "dubai", type: "Online visa", days: "3 to 5 working days", stay: "30 or 60 days", fee: 11500, service: 1500, note: "Tell us your flight first: the visa is issued against your dates." },
  { slug: "indonesia", country: "Indonesia", photo: "bali", type: "Online visa", days: "7 to 10 working days", stay: "60 days", fee: 16500, service: 2000, note: "You need a sponsor for this visa. We arrange one." },
  { slug: "saudi-arabia", country: "Saudi Arabia", photo: "madinah", type: "Online visa", days: "5 to 7 working days", stay: "Up to 90 days", fee: 21500, service: 1500, note: "Covers Umrah and visits. Health insurance is part of the fee.", extra: ["Meningitis vaccine certificate"] },
  { slug: "india", country: "India", photo: "kashmir", type: "Sticker visa", days: "7 to 15 working days", stay: "Up to 60 days", fee: 850, service: 1000, note: "Appointment slots go quickly. Start early.", extra: ["Copy of a recent utility bill"] },
  { slug: "turkiye", country: "Türkiye", photo: "ist", type: "Sticker visa", days: "15 to 25 working days", stay: "Up to 30 days", fee: 14500, service: 3000, note: "You give fingerprints at the visa centre in Dhaka.", interview: true },
  { slug: "united-kingdom", country: "United Kingdom", photo: "london", type: "Sticker visa", days: "15 to 30 working days", stay: "Up to 180 days", fee: 21900, service: 5000, note: "Your bank record and your reason to come home matter most. We review both before you apply.", interview: true },
  { slug: "switzerland", country: "Switzerland (Schengen)", photo: "swiss", type: "Sticker visa", days: "15 to 45 days", stay: "Up to 90 days", fee: 12500, service: 5000, note: "One visa covers 29 countries. Apply to the one where you stay longest.", extra: ["Travel insurance covering €30,000"], interview: true },
];
export const visa = (s: string) => visas.find((v) => v.slug === s);
export const papers = (v: Visa, job: Job): { name: string; hint: string }[] => {
  const base = [{ name: "Passport", hint: "Valid for 6 more months, with 2 empty pages" }, { name: "Photo", hint: "2, white background, taken in the last 3 months" }];
  if (v.type === "On arrival") return [...base, { name: "Return ticket", hint: "Booked, with your name on it" }, { name: "Hotel booking", hint: "For at least the first nights" }];
  const work = {
    Employee: [{ name: "Letter from your employer", hint: "With your post, salary and approved leave" }, { name: "Salary statement", hint: "Last 3 months" }],
    "Business owner": [{ name: "Trade licence", hint: "Current year, translated to English and notarised" }, { name: "Company bank statement", hint: "Last 6 months" }],
    Student: [{ name: "Student ID and letter from your school", hint: "Showing the leave dates" }, { name: "Sponsor's papers", hint: "Bank statement and job letter of the parent who pays" }],
    "Homemaker or retired": [{ name: "Sponsor's papers", hint: "Bank statement and job letter of the person who pays, or your pension papers" }, { name: "Marriage or family certificate", hint: "To show how you are related" }],
  }[job];
  return [...base, { name: "Bank statement", hint: "Last 6 months, stamped by the bank" }, { name: "NID copy", hint: "Or birth certificate for children" }, ...work, { name: "Flight and hotel plan", hint: "We make this for you" }, ...(v.extra ?? []).map((name) => ({ name, hint: "Only for this country" }))];
};
