import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { FaqSection } from "@/components/site/FaqSection";
import { SiteLayout } from "@/components/site/SiteLayout";
import { siteQuery } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site-url";
import { faqSchema, jsonLdScript, ogImageMeta, webPageSchema } from "@/lib/seo";

const TITLE = "الأسئلة الشائعة عن تصميم المواقع والمتاجر في الإمارات والوطن العربي | واجهة";
const DESC =
  "إجابات واضحة عن تكلفة ومدة تصميم الموقع والمتجر الإلكتروني، توافقه مع الهاتف والسيو، الدومين والاستضافة، بوابات الدفع في الإمارات، الدعم، وربط واتساب.";

export const Route = createFileRoute("/faqs")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: absoluteUrl("/faqs") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...ogImageMeta(undefined, TITLE),
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/faqs") }],
    scripts: [
      jsonLdScript(
        loaderData
          ? faqSchema(loaderData.faqs.map((faq) => ({ q: faq.question, a: faq.answer })))
          : null,
        webPageSchema({ path: "/faqs", name: TITLE, description: DESC }),
      ),
    ],
  }),
  component: FaqsPage,
});

function FaqsPage() {
  const { data } = useSuspenseQuery(siteQuery);

  return (
    <SiteLayout>
      <FaqSection faqs={data.faqs} asH1 />
    </SiteLayout>
  );
}
