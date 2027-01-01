import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/auth/admin",
          "/auth/callback",
          "/auth/update-password",
          "/bookings",
          "/catalog",
          "/categories",
          "/dashboard",
          "/finance",
          "/pricing",
          "/settings",
          "/users",
          "/workers",
          "/orders",
          "/profile",
          "/worker",
          "/partner-portal",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
