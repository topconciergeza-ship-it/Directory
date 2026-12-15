import { createServerFn } from "@tanstack/react-start";

// Public directory listings: the visitor-scoped client reads them under the
// entity's open read rule, so no elevated access is needed.
export const listBusinesses = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context.getBase44().entities.Business.list({ sort: "name", limit: 200 });
  return page.items || [];
});