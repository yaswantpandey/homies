import type { Metadata } from "next";
import { BlogClient } from "@/components/blog/BlogClient";

export const metadata: Metadata = {
  title: "Home Care Blog & Maintenance Guides",
  description:
    "Seasonal winter home care, electrical safety, plumbing maintenance, and AC servicing tips curated for Prayagraj households by Homies.",
};

export default function BlogPage() {
  return <BlogClient />;
}
