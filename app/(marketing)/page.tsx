import { HomeClosing } from "@/components/landing/home/home-closing";
import { HomeFaq } from "@/components/landing/home/home-faq";
import {
  HomeOccasionProvider,
  MOMENTS_SECTION_ID,
} from "@/components/landing/home/home-occasion-context";
import { HomeReactions } from "@/components/landing/home/home-reactions";
import { HomeRecipientBand } from "@/components/landing/home/home-recipient-band";
import { HomeRibbon } from "@/components/landing/home/home-ribbon";
import { HomeSteps } from "@/components/landing/home/home-steps";
import { HomeTrustStrip } from "@/components/landing/home/home-trust-strip";
import {
  type HomeGift,
  OccasionPicker,
} from "@/components/landing/home/occasion-picker";
import { PosterCarousel } from "@/components/landing/home/poster-carousel";
import { ShopHome } from "@/components/landing/shop/shop-home";
import { OCCASIONS } from "@/constants/occasions";
import { ROUTES } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { getFeaturedExperiencesView } from "@/lib/server/experiences";
import { getGiftCatalog, getGiftCategories } from "@/lib/server/gifts";
import { getSiteSettings } from "@/lib/server/site-settings";
import { getApprovedTestimonials } from "@/lib/server/testimonials";

// Public catalog fetches ISR for 60s (site-settings, pricing, gifts, testimonials).
export const revalidate = 60;

/** Every gift the occasion picker can show, in first-mention order. */
const HOME_GIFT_SLUGS = [
  ...new Set(OCCASIONS.flatMap((item) => item.gifts.map((gift) => gift.slug))),
];

export async function generateMetadata() {
  const settings = await getSiteSettings();
  if (settings.site_mode === "v2") {
    return createMetadata({
      title: "Shop gifts & jewellery",
      description:
        "A boutique for jewellery, keepsakes, and thoughtful gifts — curated to feel personal, ready to wrap and ship.",
      path: "/",
    });
  }
  return createMetadata({
    title: "Digital gifts for the people you love",
    description:
      "Choose a gift, add your photos and words, and send it with a private link. For birthdays, anniversaries, apologies and ordinary days. Free to make, pay only when you send.",
    path: "/",
  });
}

export default async function HomePage() {
  const settings = await getSiteSettings();

  if (settings.site_mode === "v2") {
    const [products, categories, featured, testimonials] = await Promise.all([
      settings.show_gifts ? getGiftCatalog() : Promise.resolve([]),
      settings.show_gifts ? getGiftCategories() : Promise.resolve([]),
      settings.show_experiences
        ? getFeaturedExperiencesView()
        : Promise.resolve([]),
      getApprovedTestimonials(),
    ]);

    return (
      <ShopHome
        products={products}
        categories={categories}
        experiences={featured}
        testimonials={testimonials}
        settings={settings}
      />
    );
  }

  const [catalog, testimonials] = await Promise.all([
    settings.show_experiences
      ? getFeaturedExperiencesView()
      : Promise.resolve([]),
    getApprovedTestimonials(),
  ]);

  // Only what the picker needs crosses to the client.
  const visible = new Map(catalog.map((item) => [item.slug, item]));
  const gifts: HomeGift[] = HOME_GIFT_SLUGS.flatMap((slug) => {
    const item = visible.get(slug);
    return item
      ? [
          {
            slug,
            name: item.name,
            price: item.price,
            hasCover: Boolean(item.previewImage),
          },
        ]
      : [];
  });

  // With gifts to show, every button lands on the picker. Without (experiences
  // switched off, or none visible), send people somewhere that still works —
  // gifts shop if open, otherwise the experiences catalog.
  const hasPicker = gifts.length > 0;
  const fallbackHref = settings.show_gifts
    ? ROUTES.gifts
    : settings.show_experiences
      ? ROUTES.experiences
      : ROUTES.login;
  const ctaHref = hasPicker ? `#${MOMENTS_SECTION_ID}` : fallbackHref;

  return (
    <HomeOccasionProvider>
      <div className="kyndl-home">
        <PosterCarousel browseHref={hasPicker ? undefined : fallbackHref} />
        <HomeTrustStrip />
        {hasPicker ? (
          <OccasionPicker
            gifts={gifts}
            showGiftFinder={settings.show_recommend}
          />
        ) : null}
        <HomeRibbon />
        <HomeSteps
          ctaHref={ctaHref}
          covers={gifts
            .filter((gift) => gift.hasCover)
            .slice(0, 3)
            .map((gift) => gift.slug)}
        />
        <HomeRecipientBand />
        <HomeReactions items={testimonials} />
        <HomeFaq />
        <HomeClosing ctaHref={ctaHref} />
      </div>
    </HomeOccasionProvider>
  );
}
