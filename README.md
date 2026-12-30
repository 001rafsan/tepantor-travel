# Tepantor: travel agency website

Live demo: https://001rafsan.github.io/tepantor-travel/

Flight, hotel, holiday, visa, shop, gift card, shob ek jaygay. "Tepantor" ekta placeholder nam.

## Chalano

```
npm install
npm run dev        # http://localhost:3000
npm run build      # live korar age
npm start
```

Node 20 ba tar upore lagbe.

## GitHub e live kora

GitHub Pages e kono server nei, tai site ta age plain file e lekha hoy. `main` branch e code, `gh-pages` branch e ready file.

```bash
node scripts/pages.mjs      # "out" folder e puro site (age npm run dev bondho korun)
bash scripts/publish.sh     # out folder ta gh-pages branch e pathay
```

Onno thikanay nile `OWNER=... REPO=... node scripts/pages.mjs`.

## Kon page e ki ache

| Page | Ki kore |
|---|---|
| `/` | 3D plane, search, globe e route ar bhara, weekend trip, holiday, hotel, passport, proshno |
| `/flights` | Round trip, one way, several cities. Din dhore bhara, filter, sort, bag ar refund er niyom |
| `/hotels` | Filter, room, tarikh, chhobi, kacher jayga |
| `/holidays` | Package, din-wise plan, room er dhoron, mot dam |
| `/visa` | Desh dhore kagoj er list (chakri, business, student, homemaker), fee, shomoy |
| `/book` | Jatri, seat, extra bag, insurance, gari, deal code, Kori point, payment, 6 ghonta hold |
| `/trips` | Ticket, hold er taka dewa, date change, cancel ar refund er hishab, print, saved jayga |
| `/shop` | 9 ta product, 3D te ghuriye dekha jay, bag |
| `/gift-card` `/deals` `/medical` `/support` `/credits` | Gift card, 5 ta code, medical trip, help, chhobi kar tola |

## Live korar age ja bodlate hobe

1. **`lib/site.ts`**: nam, phone, WhatsApp, email, office, website er thikana. `demo: false` korle "sample" lekha chole jabe ar Google site ta index korte parbe. Logo: `components/site/Logo.tsx` ar `app/icon.svg`.
2. **Bhara**: `lib/flights.ts` er `searchFlights()` ekhon hishab kore sample bhara banay. Ekhane asol API (GDS ba aggregator) boshbe. Airline er nam asol, kintu bhara, shomoy ar flight number asol na.
3. **Hotel, package, visa, product, code**: `lib/hotels.ts`, `holidays.ts`, `visas.ts`, `shop.ts`, `deals.ts`. Hotel er nam banano. Visa fee ar kagoj sample, embassy theke miliye nite hobe.
4. **Niyom**: refund, change fee, warranty, "24 ghonta phone" er moto kotha gula sample. `lib/faq.ts`, `app/support/page.tsx`, `app/medical/page.tsx` ar `components/home/` te ache. Je kaj apnara koren na, shei line muche din.
5. **Payment**: `components/book/Checkout.tsx` er `pay()`. Ekhane bKash, Nagad ba SSLCommerz boshbe. Ekhon kono taka kate na.
6. **Login SMS**: `components/site/Login.tsx`. Ekhon jekono 4 digit chole.
7. **Form**: `components/Ask.tsx` ar `components/home/Rough.tsx`. Ekhon kothao jay na.
8. **Data**: booking ekhon shudhu browser e thake (`lib/store.ts`), passport number shoho. Asol customer neowar age egula server e nite hobe: `save()` er jaygay API boshbe.

## Chhobi ar 3D

- Chhobi Wikimedia Commons er, free licence e. Shorto holo nam dewa, tai `/credits` page ta rakhben. Notun chhobi: `scripts/photos.list.json` e likhe `node scripts/photos.mjs`.
- Plane, globe, passport, ticket, product shob code e banano (`components/three/`). Product bodlale: `npm run dev` chalu rekhe `node scripts/goods.mjs 3000`.
- `three` er version `~0.188.0` e atkano. `components/three/skylight.ts` ei version er bhitorer format use kore, tai boro update er por plane er alo dekhe niben.
