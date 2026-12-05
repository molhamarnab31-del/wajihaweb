import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProjectsBrowser } from "@/components/site/ProjectsBrowser";
import { categoriesQuery, projectsQuery, siteQuery } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site-url";
import { itemListSchema, jsonLdScript, ogImageMeta, webPageSchema } from "@/lib/seo";

const TITLE = "أعمالنا — نماذج تصميم مواقع ومتاجر إلكترونية في الإمارات والوطن العربي | واجهة";
const DESC =
  "تصفح نماذج مواقع ومتاجر إلكترونية صممناها لقطاعات مختلفة في الإمارات والوطن العربي: متاجر، مطاعم، شركات، عقارات وعيادات. اطلب تصميمًا مخصصًا لمشروعك.";

export const Route = createFileRoute("/projects/")({
  loader: async ({ context }) => {
    const [, projects, categories] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(projectsQuery),
      context.queryClient.ensureQueryData(categoriesQuery),
    ]);
    return { projects, categories };
  },
  head: ({ loaderData }) => {
    const projects = loaderData?.projects ?? [];
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...ogImageMeta(undefined, TITLE),
        { property: "og:url", content: absoluteUrl("/projects") },
      ],
      links: [{ rel: "canonical", href: absoluteUrl("/projects") }],
      scripts: [
        jsonLdScript(
          itemListSchema({
            name: "أعمال واجهة",
            items: projects.map((p) => ({ name: p.title, path: `/projects/${p.slug}` })),
          }),
          webPageSchema({ path: "/projects", name: TITLE, description: DESC }),
        ),
      ],
    };
  },
  component: ProjectsPage,
});

function ProjectsPage() {
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  return (
    <SiteLayout>
      <section className="container-x pt-14 pb-4 md:pt-20">
        <h1 className="mt-2 text-4xl font-bold leading-tight md:text-6xl">
          أعمالنا في تصميم المواقع والمتاجر
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          استكشف مجموعة من المواقع والمتاجر الإلكترونية التي صممناها وطورناها لمشاريع وشركات في
          الإمارات والوطن العربي.
        </p>
      </section>
      <section className="container-x pt-8">
        <h2 className="sr-only">قائمة المشاريع</h2>
        <ProjectsBrowser projects={projects} categories={categories} large />
      </section>
    </SiteLayout>
  );
}
