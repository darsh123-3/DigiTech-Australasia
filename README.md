# DigiTech Australasia website

React, TypeScript and Vite. Every page is built into a plain HTML file, so ordinary cPanel hosting is enough: no Node on the server.

## Run it

Needs Node 22.12 or newer.

```powershell
npm install
npm run dev
```

Build the finished site, then look at it exactly as the server will show it:

```powershell
npm run build
npm run check:content
npm run preview
```

`check:content` reads all the finished pages and stops on wording that has not been confirmed (trade approval, RCM, OIML, "Australian made", borrowed statistics, prices) and on duplicate titles.

## Put it on cPanel

1. Run `npm run build`. The site is in `build/client`.
2. In cPanel, open **SSL/TLS Status** and check that digitechaustralasia.com has a certificate. Do this first: the site sends every visitor to https.
3. Open **File Manager**, go to `public_html`, then **Settings** and turn on **Show hidden files**.
4. If there is an old site in `public_html`, download a copy before removing it.
5. Zip the *contents* of `build/client` (not the folder itself). Upload the zip to `public_html` and choose **Extract**. Check that `.htaccess` is there.
6. Visit `/`, `/products/crane-scales` and a made-up address. The last one should show an empty scale reading 0.000 kg.
7. In Google Search Console, submit `https://digitechaustralasia.com/sitemap.xml`.

To update later, build again and upload over the top. Old files in `assets/` can stay for a week or so, for people who still have the old page open.

## Change things

| What | Where |
| --- | --- |
| Phone, email, address, ABN, WhatsApp | `src/config/brand.ts` |
| Claims waiting for approval (never shown) | `src/config/claims.ts` |
| Products | `src/data/products.agri.ts`, `src/data/products.weighing.ts` |
| Spec tables | `src/data/specs.agri.ts`, `src/data/specs.weighing.ts` |
| Colours, type, spacing | top of `src/app.css` |
| Field and factory photos | `photos/`, then `npm run photos` |
| Tab icon and sharing picture | `npm run icons` |
| Home page sections | `src/components/home/` |
| Where enquiries go | `submitEnquiry()` in `src/lib/enquiry.ts` |

**Swap a product photo.** Put the new file at `photos/products/<same-name>.webp`, remove its line from `scripts/framing.json` if it has one, and run `npm run images -- --only=<same-name>`. The originals in `photos/products` are not published. Your file is kept; only the smaller sizes are remade. A plain white or grey background is cleared on the way (`scripts/cut-out.mjs`), so the product stands on the site's own colour. Where a maker's logo was removed, the site uses the copy in `photos/clean`, made by `node scripts/remove-logos.mjs` from `scripts/logos.json`; delete that copy when you put in a new photo. The makers' originals in `photos/products` are unchanged. Small photos are also doubled in size and lightly sharpened, but a large original always looks better: 1600 pixels wide or more is ideal.

**Confirm an approval.** Set `tradeApproved`, `rcm`, `hazardousAreaCert` or `mainsVoltage` on that product. While any of them is `"unconfirmed"`, the page says "Ask us about Australian approvals".

**Connect a real form.** Replace the inside of `submitEnquiry()` and return `{ status: "sent" }` only when the server has accepted the message. Until then the form has two buttons, WhatsApp and email. Each opens with the whole enquiry written in it, and the page says plainly that the visitor still has to press send. The number and the address are in `brand.ts`.

## Still to confirm

- ABN (`abn` in `brand.ts`; the footer shows it once filled in)
- Relationship to the makers, FZ Evergreen Agro Tech and Weightec Automations, and their permission to sell under the DigiTech Australasia name. At the client's request the site's text names only DigiTech Australasia. The client confirmed in January 2027 that both makers agreed to their logos being removed from the product photos; keep that agreement in writing.
- Whether to show the street address (`SHOW_STREET_ADDRESS` in `brand.ts`)
- For every product: NMI trade approval, RCM, hazardous-area certification, mains voltage
- Which Australian networks the 4G products work on
- A photo of the Auto Irrigation System. The maker has none on its site, only a drawn sample screen, so ours shows a field photo, labelled as such.
- Figures for six scales: crane, flameproof, barcode label printing, pallet, piece counting, roller
- Privacy and terms wording, by someone qualified

## Photos worth replacing

These are the makers' own photos. Only plain backgrounds were cleared.

- Names of other makers in product photos. Six controllers carry the name Supmeter and one kmrxxt. They were not part of the makers' agreement to remove logos, so they are untouched.
- Pocket Soil Sensor: a badge covered the bottom right corner of the photo, so the leaves there and a short piece of cable under the phone are rebuilt.
- Irrigation Controller and Fertigation Controller: the maker’s name, address, phone number and QR code were removed. A badge covered the bottom right corner of each photo, so the soil there, and the last corner of the fertigation frame, are rebuilt from the rest of the same photo. Ask the maker for clean originals.
- Some devices show CE, FCC or RoHS marks. The site makes no such claim, but the marks are visible.
- Several controllers carry a third brand, Supmeter, or its model numbers.
- The hanging scale's app shows rupees.

## Field and factory photos

Ten general photos, all free for commercial use: seven from Unsplash (https://unsplash.com/license) and three in the public domain (CC0). The opening picture is brightened a little. They are never shown as a product, and the Terms page says they are not our own sites or customers.

| File in `photos/` | Page on unsplash.com/photos/ |
| --- | --- |
| paddock | zm3b7LeusHI |
| irrigator-dusk | k17Fp0Fz6GI |
| silos | hXxVD7vmJdI |
| conveyor | qVpGF1mlaM8 |
| sprinkler | sktVzTJcGAs |
| wheat | H73WDAw1Ly4 |
| sorting | IvnWhkmpKvk |
| irrigator-wheels | the irrigator-dusk photo, mirrored. In both, the irrigator maker's sign was filled in with sky; the untouched photo is in `photos/originals` |
| tractor | CC0, rawpixel.com/image/434522 (Carol Highsmith) |
| cattle | CC0, stocksnap.io/photo/cows-field-BOAF6VEUMD |
| greenhouse | CC0, stocksnap.io/photo/greenhouse-plants-C9C8A976A0 |

## Colours, light and dark

Blue means the farm range. Weighing products stand on warm stone with orange accents, on rust in dark mode. The colours for both modes are at the top of `src/app.css`. Large panels use a midnight navy or a deep ember orange with light falling from the top left (`--navy-a`, `--navy-b`, `--ember-a`, `--ember-b`). Bright orange is kept for buttons.

The site follows the visitor's computer or phone setting. The switch in the header changes it and the choice is remembered on that device (`src/lib/theme.ts`). The opening picture changes too: a paddock by day, an irrigator at dusk.

## How the moving parts work

All motion is plain CSS that moves or fades finished pictures. There is no animation or 3D library. Visitors who ask for reduced motion see the same pages standing still.

- `components/Header`: raised bar, menu words that roll over, product menu, light and dark switch. On phones, a row of pages under the bar that stays at the top while scrolling.
- `components/home/Hero`: five real places, each with a product in front. Every four seconds a slanted orange edge sweeps across and uncovers the next place; the pictures themselves stand still. It has previous, pause and next buttons, stops while pointed at, and the product glides left and right with the mouse and lifts a little under it, without growing (the crane scale hangs on its chain and swings).
- `components/home/Ranges`: farm and plant, one panel cut on a slant.
- `components/home/Connected`: the showroom. Six real devices on round stands, one each for 4G, solar, digital scales, Bluetooth, touch screens and network. Pointing at one raises its stand.
- `data/tech.ts`: the technology in each product, from the makers' own figures. It feeds the home section, the labels on product cards, "Technology inside" on product pages and the filter. Only add what the maker states; a `?` marks an optional extra.
- `components/Logo` and `logo-paths.json`: the company logo as outlines, with a light version for dark places. `npm run icons` draws the tab icons and the sharing picture from the same file.
- `components/ProductPicker`: the product list in the enquiry form. Type to search, or scroll; works by mouse, touch and keyboard.
- `components/home/Finder`: ten tiles, one for each thing you can measure.
- `components/home/Shelf`: farm and plant products to browse with the arrows or by swiping.
- `components/home/Season`: six stages of a crop as sheets that slide over each other every four seconds (`.sheet-time` in `app.css`), with a pause button; on phones, a row to swipe.
- `components/home/Path` and `pour.ts`: a drawing you can play with. Grain pours into a bin, the bin bends a steel bar, a signal travels and a number climbs. It is labelled as a demo, runs only while on screen, stops with the Stop button and stands still for people who ask for less motion.

`_previous/` holds the first two designs. It is not built or uploaded and can be deleted.
