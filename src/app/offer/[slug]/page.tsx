import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLandingPageBySlug, getSiteSettings } from "@/lib/data";
import { LandingPageView } from "@/components/LandingPageView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getLandingPageBySlug(slug);
  if (!page) return { title: "Offer Not Found" };
  return {
    title: `${page.title} — Special Offer`,
    description: page.hero_subheadline || page.hero_headline,
  };
}

export default async function OfferLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [page, { settings }] = await Promise.all([
    getLandingPageBySlug(slug),
    getSiteSettings(),
  ]);

  if (!page) {
    notFound();
  }

  return <LandingPageView page={page} settings={settings} />;
}
