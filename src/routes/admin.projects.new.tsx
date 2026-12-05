import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const Route = createFileRoute("/admin/projects/new")({
  component: () => (
    <div>
      <PageHeader title="إضافة مشروع" />
      <ProjectForm />
    </div>
  ),
});
