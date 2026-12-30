export type Product = { slug: string; name: string; group: "Bags" | "On the plane" | "Power and data"; price: number; was?: number; line: string; specs: string[] };
// Sample products. Pictures are 3D models from components/three/goods.ts; run scripts/goods.mjs after changing one.
export const products: Product[] = [
  { slug: "cabin-case", name: "Cabin case, 38 litres", group: "Bags", price: 6900, was: 7800, line: "Fits the overhead bin on every airline we sell.", specs: ["55 × 38 × 20 cm", "2.6 kg", "TSA lock", "2-year repair"] },
  { slug: "packing-cubes", name: "Packing cubes, set of 3", group: "Bags", price: 1650, line: "Clean, worn and small things, each in its own box.", specs: ["Large, medium, small", "Two-way zips", "Washes at 30°"] },
  { slug: "headphones", name: "Quiet headphones", group: "On the plane", price: 8900, was: 9900, line: "Takes the engine noise out of a long flight.", specs: ["30 hours a charge", "Folds flat", "Cable for seat screens"] },
  { slug: "neck-pillow", name: "Neck pillow", group: "On the plane", price: 1450, line: "Thinner at the back, so your head is not pushed forward.", specs: ["Memory foam", "Cover comes off to wash", "Rolls to the size of a mug"] },
  { slug: "flask", name: "Steel bottle, 600 ml", group: "On the plane", price: 1250, line: "Empty through security, full at the gate.", specs: ["Cold for 18 hours", "310 g", "Fits a seat pocket"] },
  { slug: "adapter", name: "One plug for everywhere", group: "Power and data", price: 1850, line: "Works in 150 countries, charges three things at once.", specs: ["Two USB-C, one USB-A", "65 W", "Fused"] },
  { slug: "esim-asia", name: "eSIM, 12 countries in Asia", group: "Power and data", price: 1490, line: "Scan before you fly. Online when you land.", specs: ["10 GB", "15 days", "Keeps your own number"] },
  { slug: "esim-gulf", name: "eSIM, Gulf and Saudi Arabia", group: "Power and data", price: 1790, line: "Made for Umrah and work trips.", specs: ["8 GB", "30 days", "Works in 6 countries"] },
  { slug: "esim-world", name: "eSIM, 90 countries", group: "Power and data", price: 2990, line: "One plan for a trip with several stops.", specs: ["10 GB", "30 days", "Top up from your trips page"] },
];
