/**
 * Line drawings that stand in where no photo of a product has been supplied. They show the kind of thing it is,
 * and are always labelled "Photo to come". One path each, drawn on a 96 by 96 grid, for the site and the PDFs.
 */
const byCategory: Record<string, string> = {
  // A controller rack with its modules, lights and wires
  "ed-automation": "M12 24h72v42H12zM32 24v42M50 24v42M67 24v42M18 32h8v10h-8zM38 32h6M38 38h6M38 44h6M56 32h5M56 38h5M56 44h5M73 32h5M73 38h5M73 44h5M38 58h6M56 58h5M73 58h5M8 72h80M41 66v14h-10M58 66v20H46M75 66v14h10",
  // A robot arm
  "ed-robotics": "M20 84h34M26 84v-8h22v8M37 76V62M37 62a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM34 49 27 26M41 50l-7-25M30 27a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM37 17l27 7M36 24l26 7M67 33a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM67 33v9M58 42h18M60 42v12M74 42v12",
  // A placement head over a board on a conveyor
  "ed-pcb-making": "M8 74h80M8 82h80M16 78h.01M32 78h.01M48 78h.01M64 78h.01M80 78h.01M22 66h52v8H22zM30 60h9v6h-9zM57 60h9v6h-9zM12 18h72M12 24h72M40 24h16v14H40zM44 38v8h8v-8M48 46v8M45 54h6v6h-6z",
  // A headset
  "ed-ar-vr": "M16 40c0-6 4-10 10-10h44c6 0 10 4 10 10v18c0 6-4 10-10 10H60c-4 0-5-3-7-6s-3-4-5-4-3 1-5 4-3 6-7 6H26c-6 0-10-4-10-10zM30 40h36M16 44H9v14h7M80 44h7v14h-7M28 30c2-9 10-14 20-14s18 5 20 14",
  // A factory and its copy on a screen
  "ed-industry-4": "M10 82V46l14 9v-9l14 9v-9l14 9v27zM18 64h8v8h-8zM34 64h8v8h-8zM16 48l2-24h7l1.500 23M52 12h34v24H52zM64 44h10M69 36v8M58 29l6-7 6 4 9-9M62 55c8 0 14 4 16 12M74 63l4 5 4-5",
  // An electric car being charged
  "ed-e-mobility": "M10 68V54c0-3 2-5 5-6l8-2 8-13c1-2 3-3 5-3h20c3 0 5 1 7 3l9 13 4 1c4 1 6 4 6 7v14h-6M66 68H32M18 68h-8M25 76a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM73 76a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM23 46h49M48 30v16M52 8 40 20h10l-4 9",
  // A bench printer making a part
  "ed-idea": "M18 84V14h60v70M12 84h72M18 24h60M42 20h12v14H42zM45 34l3 6 3-6M28 72h40M34 72V58h28v14M34 58l7-8h28l-7 8M69 50v14l-7 8M26 84v-6h44v6",
  // A printed board
  "ed-fabrication": "M12 20h72v56H12zM36 38h22v20H36zM42 38v-8M48 38V28M54 38v-8M42 58v8M48 58v10M54 58v8M36 44h-9M36 52H23M58 44h9M58 52h13M20 28h.01M76 28h.01M20 68h.01M76 68h.01M27 44V32M71 52v12",
  // A chip that sees
  "ed-ai": "M24 24h48v48H24zM34 12v12M48 12v12M62 12v12M34 72v12M48 72v12M62 72v12M12 34h12M12 48h12M12 62h12M72 34h12M72 48h12M72 62h12M32 48c4-7 9-10 16-10s12 3 16 10c-4 7-9 10-16 10s-12-3-16-10zM48 53a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",
  // A cabinet with a controller in its door
  "pw-systems": "M34 12h42v70H34zM34 12 20 18v58l14 6M24 28l6-2M24 34l6-2M24 40l6-2M48 22h14v17H48zM51 27h8M52 33h.01M55 33h.01M58 33h.01M41 50v12M41 56h5M60 48l-7 11h7l-3 11 9-13h-7l4-9zM40 82v4M70 82v4",
  // A dashboard
  "pw-monitoring": "M10 16h76v50H10zM36 80h24M48 66v14M10 28h76M17 22h.01M23 22h.01M18 56l10-12 9 7 11-15 9 9M66 36v20M73 42v14M80 33v23",
};
const bySlug: Record<string, string> = {
  // A two-finger gripper
  "robot-gripper-kit": "M34 10h28v14H34zM40 24h16v8H40zM22 32h52v14H22zM26 46v14l8 8v16h8V64l-6-6V46M70 46v14l-8 8v16h-8V64l6-6V46M48 72h.01M30 39h.01M66 39h.01",
};
export const drawingOf = (slug: string, category: string) => bySlug[slug] ?? byCategory[category] ?? "M14 26l34-14 34 14v42L48 84 14 68zM14 26l34 14 34-14M48 40v44";
