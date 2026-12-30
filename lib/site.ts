// Everything the agency must fill in before launch lives here.
export const site = {
  name: "Tepantor",
  tagline: "Flights, hotels, holidays and visas from Bangladesh",
  url: process.env.NEXT_PUBLIC_SITE ?? "https://tepantor.example",
  /** Shows the small "sample fares" note. Turn off once a live fare API is connected. */
  demo: true,
  phone: "09600 000 000",
  whatsapp: "8801700000000",
  email: "hello@tepantor.example",
  offices: [
    { city: "Dhaka", area: "Banani", hours: "10 am to 8 pm, every day" },
    { city: "Chattogram", area: "GEC Circle", hours: "10 am to 7 pm, closed Friday" },
    { city: "Sylhet", area: "Zindabazar", hours: "10 am to 7 pm, closed Friday" },
  ],
  /** 1 Kori = BDT 1 off. Customers earn 1 Kori for every BDT 100 they spend. */
  koriPer: 100,
};
