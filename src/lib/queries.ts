import { queryOptions } from "@tanstack/react-query";
import {
  getProject,
  getService,
  getSiteData,
  listCategories,
  listProjects,
  listServices,
} from "./public.functions";

export const siteQuery = queryOptions({ queryKey: ["site"], queryFn: () => getSiteData() });
export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: () => listCategories(),
});
export const projectsQuery = queryOptions({
  queryKey: ["projects"],
  queryFn: () => listProjects(),
});
export const projectQuery = (slug: string) =>
  queryOptions({ queryKey: ["project", slug], queryFn: () => getProject({ data: { slug } }) });
export const servicesQuery = queryOptions({
  queryKey: ["services"],
  queryFn: () => listServices(),
});
export const serviceQuery = (slug: string) =>
  queryOptions({ queryKey: ["service", slug], queryFn: () => getService({ data: { slug } }) });
