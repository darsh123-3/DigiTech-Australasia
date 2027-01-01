import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "src",
  ssr: false,
  // Every static path plus every product becomes a plain HTML file.
  async prerender({ getStaticPaths }) {
    const { products } = await import("./src/data/index");
    return [...getStaticPaths(), ...products.map((p) => `/products/${p.slug}`)];
  },
} satisfies Config;
