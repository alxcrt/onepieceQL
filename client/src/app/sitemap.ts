import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://onepieceql.com" }, { url: "https://onepieceql.com/characters" }, { url: "https://onepieceql.com/devil-fruits" }];
}
