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
| Products | `src/data/products.agri.ts`, `.weighing.ts`, `.education.ts`, `.power.ts` |
| Spec tables | `src/data/specs.agri.ts`, `.weighing.ts`, `.education.ts`, `.power.ts` |
| Product types and ranges, the main categories and sub-categories of education, the six labs of embedded (their products are in the education files) and the six types of power control | `src/data/categories.ts` |
| Drawings shown where there is no photo | `src/data/drawings.ts` |
| Colours, type, spacing | top of `src/app.css` |
| Product PDFs and catalogues | `npm run pdfs` (needs Chrome on this computer) |
| Field and factory photos | `photos/`, then `npm run photos` |
| Tab icon and sharing picture | `npm run icons` |
| Home page sections | `src/components/home/` |
| Products in the opening. Every product whose photo stands free of its background joins by itself, one from every range each round. Which come first, short names, backgrounds, photos held back because of a logo, and photos left out because they do not cut free cleanly | `first`, `short`, `byType`, `wait` and `skip` in `src/data/hero.ts` |
| Products photographed in a room or a field, cut free for the opening. The full photo stays on every other page. Trace the product in the photo's own pixels, then `node scripts/stand.mjs <name>` and `node scripts/trim.mjs` | `scripts/stand.outlines.mjs` |
| The font (one font, one width, for all text) | `npm run fonts` |
| Where enquiries go | `submitEnquiry()` in `src/lib/enquiry.ts` |

**Product PDFs and catalogues.** Each product has a PDF sheet and each product type has a catalogue. There is also a full one for agriculture, weighing, education, embedded and power control, and a complete one. All are in `public/downloads`. They are made from the same facts and photos as the site, so run `npm run pdfs` after you change a product or a photo, then build. Only the ones that changed are made again; `npm run pdfs -- --force` makes them all. Commit the files: Vercel has no Chrome to make them.

**Swap a product photo.** Put the new file at `photos/products/<same-name>.webp`, remove its line from `scripts/framing.json` if it has one, and run `npm run images -- --only=<same-name>`. The originals in `photos/products` are not published. Your file is kept; only the smaller sizes are remade. A plain white or grey background is cleared on the way (`scripts/cut-out.mjs`), so the product stands on the site's own colour. Where a maker's logo was removed, the site uses the copy in `photos/clean`, made by `node scripts/remove-logos.mjs` from `scripts/logos.json`; delete that copy when you put in a new photo. The makers' originals in `photos/products` are unchanged. Small photos are also made two or three times larger, cleaned of noise and sharpened (`scripts/enhance.mjs`), but a large original always looks better: 1600 pixels wide or more is ideal. Two photos were mended by hand and are used as they are from `photos/ready` (`scripts/retouch.mjs`): the Weather Station, and the Pocket Soil Sensor, whose phone screen was set again from the maker's blurred picture. Delete the copy there when you put in a new photo of either.

**Add a photo to a product that has none.** Put it at `photos/products/<name>.webp`, add `<name>` to the `client` list in `scripts/image-list.json`, and add `"image": "<name>"` to the product. Then run `npm run images -- --only=<name>` and `npm run pdfs`. If a photo shows a similar model and not this one, say so with `photoNote`.

**Confirm an approval.** Set `tradeApproved`, `rcm`, `hazardousAreaCert` or `mainsVoltage` on that product. While any of them is `"unconfirmed"`, the product page says nothing about approvals (the client took the notice off in January 2027). The PDFs say they are not yet confirmed, and the Terms page says not to assume them. Never write that a product is approved until it is.

**Connect a real form.** Replace the inside of `submitEnquiry()` and return `{ status: "sent" }` only when the server has accepted the message. Until then the form has two buttons, WhatsApp and email. Each opens with the whole enquiry written in it, and the page says plainly that the visitor still has to press send. The number and the address are in `brand.ts`.

## Still to confirm

- ABN (`abn` in `brand.ts`; the footer shows it once filled in)
- Relationship to the makers, FZ Evergreen Agro Tech and Weightec Automations, and their permission to sell under the DigiTech Australasia name. At the client's request the site's text names only DigiTech Australasia. The client confirmed in January 2027 that both makers agreed to their logos being removed from the product photos; keep that agreement in writing.
- Education, embedded and power control (84 products, added January 2027 from the files the client sent). Still open: written permission from the makers of these products to sell them under the DigiTech Australasia name and to remove their logos from the photos. The client's own notes say the "DIGITECH" name on the robot, kit and machine photos was added by editing and is not proof of private-label equipment.
- Photos of 16 training products and the cloud software, which show a drawing and "Photo to come". Thirteen more show a similar model or the line they belong to, and say so.
- Artix-7 board: the maker's text calls it a Spartan-7, but its part number (XC7A35T) is an Artix-7, so the site says Artix-7. Spartan-6 Lite board: the files give two different pin counts, so the site gives none.
- For every product: NMI trade approval, RCM, hazardous-area certification, mains voltage
- Which Australian networks the 4G products work on
- A photo of the Auto Irrigation System. The maker has none on its site, only a drawn sample screen, so ours shows a field photo, labelled as such.
- Figures for six scales: crane, flameproof, barcode label printing, pallet, piece counting, roller
- Privacy policy and terms of use (`src/routes/privacy.tsx`, `src/routes/terms.tsx`, written January 2027): to be read by an Australian lawyer before launch, and by the client, because they make promises on its behalf. Confirm these: answers to privacy requests and complaints within 30 days, telling people before their details go to a maker, news and offers only with consent, no automated decisions, deleting details no longer needed, where the email provider and web host keep data, and in which countries the makers are. Change the privacy policy first if analytics, adverts or a form that stores enquiries are ever added

## Photos worth replacing

These are the makers' own photos. Only plain backgrounds were cleared.

- Names of other makers in product photos. Six controllers carry the name Supmeter and one kmrxxt. They were not part of the makers' agreement to remove logos, so they are untouched.
- Pocket Soil Sensor: a badge covered the bottom right corner of the photo, so the leaves there and a short piece of cable under the phone are rebuilt.
- Irrigation Controller and Fertigation Controller: the maker’s name, address, phone number and QR code were removed. A badge covered the bottom right corner of each photo, so the soil there, and the last corner of the fertigation frame, are rebuilt from the rest of the same photo. Ask the maker for clean originals.
- Some devices show CE, FCC or RoHS marks. The site makes no such claim, but the marks are visible.
- Several controllers carry a third brand, Supmeter, or its model numbers.
- The hanging scale's app shows rupees.
- Several training boards have "Make in India" printed on them, and the SPF controllers a CE mark.
- Nine training photos are small (180 to 370 pixels wide): CNC milling simulator, hydraulic workstation, Industry 4.0 platform, mechatronics line, both PCB milling machines, plated through hole system, process trainer and welding simulator. They are not shown larger than they can bear. Larger originals would look better.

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

- `components/Header`: raised bar, menu words that roll over, light and dark switch. On phones, a row of pages under the bar that stays at the top while scrolling.
- `components/ProductCard`: the description comes in word by word as the card is reached, and an orange line runs under it when the card is pointed at. Opening a product carries its picture to the product page, where the description slides out from behind it.
- `components/Booklet`: one catalogue on `/catalogues`, drawn as a booklet.
- `components/home/Hero`: one product from every range in the order of the header, then another from each, until all have been shown (`data/hero.ts`). A new visit carries on with the next round. Every four seconds a slanted orange edge sweeps across and uncovers the next place; the pictures themselves stand still. It has previous, pause and next buttons, stops while pointed at, and the product glides left and right with the mouse and lifts a little under it, without growing (the crane scale hangs on its chain and swings).
- `components/home/Path` and `pour.ts`: the weight demo. Grain pours into a bin, the bin bends a steel bar, a signal travels and a number climbs. It is labelled as a demo, runs only while on screen, and stands still for people who ask for less motion.
- `components/home/Connected`: the showroom. Six real devices on round stands: 4G, solar, robotics, digital scales, power and network. Pointing at one raises its stand.
- `data/tech.ts`: the technology in each product, from the makers' own figures. It feeds the home section, the labels on product cards, "Technology inside" on product pages and the filter. Only add what the maker states; a `?` marks an optional extra.
- `components/Logo` and `logo-paths.json`: the company logo as outlines, with a light version for dark places. `npm run icons` draws the tab icons and the sharing picture from the same file.
- `components/ProductPicker`: the product list in the enquiry form. Type to search, or scroll; works by mouse, touch and keyboard.
- `components/home/Finder`: twelve tiles: ten things you can measure, plus training and power. Connected, Finder, Path and Shelf share one surface (`.sheet` in `app.css`), so the page reads as one.
- `components/home/Shelf`: products for the classroom, switchboard, farm and plant, to browse with the arrows or by swiping.

`_previous/` holds the first two designs. It is not built or uploaded and can be deleted.

## Speed

- `vite.config.ts` keeps the preview (`npm run dev`) from watching `build/` and the photo and PDF folders. Without it, a build made while the preview is open leaves it busy for good and every page slow.
- The products page opens with 24 cards and adds six more at a time, well before they are reached (`batch` in `src/routes/products.tsx`).
- The opening scenes fetch only the place on show and its neighbours (`got` in `components/home/Hero.tsx`).
- `vercel.json` (Vercel) and `.htaccess` (cPanel) let browsers keep photos, fonts and code.
- On Vercel the site is plain files: `"framework": null` in `vercel.json`. Leave it so. With the React Router preset, a missing code file is answered with a page marked "200, keep for a year". Someone who opened the site while a new version was going live could keep that page in place of the code, and then no button or animation worked, even after a refresh. `src/lib/mend.ts` also repairs such a page by itself.
- Judge speed on the finished site: `npm run build`, then `npm run preview`. The `dev` address always sends more, unpacked files.
- Opening a product moves only its picture, from the card to its place (`carry` in `ProductCard.tsx`, the layout effect in `product.tsx`). The specifications and related products are added once it has landed. Do not go back to browser view transitions for this: they froze the page for 0.1 to 0.3 seconds.
- While the first page opens, the parts below the screen are not laid out yet (`html:not([data-laid])` in `app.css`, lifted by `useRestOfPage` in `root.tsx`).
