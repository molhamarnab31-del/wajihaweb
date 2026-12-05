import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const Route = createFileRoute("/admin/projects/$id")({ component: EditProject });

function EditProject() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "project", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  if (isLoading) return <p className="text-muted-foreground">جارٍ التحميل...</p>;
  if (!data) return <p>المشروع غير موجود.</p>;
  return (
    <div>
      <PageHeader
        title={`تعديل: ${data.title}`}
        action={
          data.is_published ? (
            <Link
              to="/projects/$slug"
              params={{ slug: data.slug }}
              target="_blank"
              className="inline-flex items-center gap-1 text-sm font-bold text-primary"
            >
              عرض في الموقع <ExternalLink className="size-4" />
            </Link>
          ) : undefined
        }
      />
      <ProjectForm key={data.id} initial={data} />
    </div>
  );
}
