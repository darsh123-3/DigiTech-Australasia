import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("products", "routes/products.tsx"),
  route("products/:slug", "routes/product.tsx"),
  route("catalogues", "routes/catalogues.tsx"),
  route("solutions/agriculture", "routes/agriculture.tsx"),
  route("solutions/weighing", "routes/weighing.tsx"),
  route("solutions/education", "routes/education.tsx"),
  route("solutions/embedded", "routes/embedded.tsx"),
  route("solutions/power", "routes/power.tsx"),
  route("technology", "routes/technology.tsx"),
  route("about", "routes/about.tsx"),
  route("contact", "routes/contact.tsx"),
  route("privacy", "routes/privacy.tsx"),
  route("terms", "routes/terms.tsx"),
  route("404", "routes/not-found.tsx", { id: "not-found-page" }),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
