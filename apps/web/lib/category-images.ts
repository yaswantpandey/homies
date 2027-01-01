import type { Service } from "@/lib/types";

export const CATEGORY_IMAGE_MAP: Record<string, string> = {
  all: "/images/categories/all-services.jpg",
  electrical: "/images/categories/electrical.jpg",
  plumbing: "/images/categories/plumbing.jpg",
  cleaning: "/images/categories/cleaning.jpg",
  appliances: "/images/categories/appliances.jpg",
  carpentry: "/images/categories/carpentry.jpg",
  painting: "/images/categories/painting.jpg",
  "pest-control": "/images/categories/pest-control.jpg",
};

type ServiceImageCandidate = Pick<Service, "category" | "imageUrl"> & {
  isMostBooked?: boolean;
};

/**
 * Resolves the crispest related photo for a service category, preferring
 * same-origin curated category assets and falling back to representative services.
 */
export function getCategoryImage(
  categoryId: string,
  services?: readonly ServiceImageCandidate[],
  explicitImageUrl?: string
): string {
  if (explicitImageUrl && explicitImageUrl.trim() !== "") {
    return explicitImageUrl;
  }

  const mapped = CATEGORY_IMAGE_MAP[categoryId];
  if (mapped) {
    return mapped;
  }

  if (services && services.length > 0) {
    const featured = services.find(
      (svc) => svc.category === categoryId && svc.isMostBooked && svc.imageUrl
    );
    if (featured?.imageUrl) return featured.imageUrl;

    const firstInCat = services.find(
      (svc) => svc.category === categoryId && svc.imageUrl
    );
    if (firstInCat?.imageUrl) return firstInCat.imageUrl;
  }

  return CATEGORY_IMAGE_MAP.all;
}
