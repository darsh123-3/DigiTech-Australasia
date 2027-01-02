import type { PhotoName } from "~/components/Photo";

export type Range = "agriculture" | "weighing" | "laboratory" | "education" | "embedded" | "power";
export type Measure =
  | "soil" | "water" | "weather" | "animals" | "gas"
  | "floor" | "belt" | "tank" | "pack" | "hook" | "cell" | "force";

/** "unconfirmed" means: say nothing about it on the site. */
export type Approval = "unconfirmed" | "confirmed" | "not-applicable";

/** How a model is named under the product: "WT-K3S series", "Model DCS-301". */
export const modelText = (p: { range: Range; model?: string; name: string }) =>
  !p.model || p.name.includes(p.model) ? "" : ["education", "embedded", "power"].includes(p.range) ? `${p.model.includes(" and ") ? "Models" : "Model"} ${p.model}` : `${p.model} series`;

export type SpecTable = { title?: string; head?: string[]; rows: string[][] };

export type Product = {
  slug: string;
  name: string;
  model?: string;
  range: Range;
  category: string;
  measures: readonly Measure[];
  /** What it does, in one sentence. */
  summary: string;
  uses: readonly string[];
  /** File name in photos/products, without .webp. Undefined = no photo yet. */
  image?: string;
  /** Said under a photo that does not show exactly this model. */
  photoNote?: string;
  /** A general field photo shown, and labelled as such, until there is a product photo. */
  scene?: PhotoName;
  /** Sends data over a mobile network. */
  cellular?: boolean;
  tradeApproved: Approval;
  rcm: Approval;
  hazardousAreaCert: Approval;
  mainsVoltage: Approval;
};

type Input = Omit<Product, "tradeApproved" | "rcm" | "hazardousAreaCert" | "mainsVoltage"> &
  Partial<Pick<Product, "tradeApproved" | "rcm" | "hazardousAreaCert" | "mainsVoltage">>;

/** Every product starts with all Australian approvals unconfirmed. */
export const product = (p: Input): Product => ({
  tradeApproved: "unconfirmed",
  rcm: "unconfirmed",
  hazardousAreaCert: "unconfirmed",
  mainsVoltage: "unconfirmed",
  ...p,
});

export const approvalsConfirmed = (p: Product) =>
  [p.tradeApproved, p.rcm, p.hazardousAreaCert, p.mainsVoltage].every((a) => a !== "unconfirmed");
