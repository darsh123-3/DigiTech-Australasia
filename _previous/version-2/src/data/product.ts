import type { PhotoName } from "~/components/Photo";

export type Range = "agriculture" | "weighing" | "laboratory";
export type Measure =
  | "soil" | "water" | "weather" | "animals" | "gas"
  | "floor" | "belt" | "tank" | "pack" | "hook" | "cell" | "force";

/** "unconfirmed" means: say nothing about it on the site. */
export type Approval = "unconfirmed" | "confirmed" | "not-applicable";

export type SpecTable = { head?: string[]; rows: string[][] };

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
  /** File name in public/products, without .webp. Undefined = no photo yet. */
  image?: string;
  /** A general field photo shown, and labelled as such, until there is a product photo. */
  scene?: PhotoName;
  maker: string;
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
