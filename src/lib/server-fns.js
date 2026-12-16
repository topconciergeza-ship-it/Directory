import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";

// Public directory listings: the visitor-scoped client reads them under the
// entity's open read rule, so no elevated access is needed.
export const listBusinesses = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context.getBase44().entities.Business.list({ sort: "name", limit: 200 });
  return page.items || [];
});

// Self-service account deletion: a signed-in visitor may delete only their own
// user record, so the call runs as them, never as the service role.
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    await context.getBase44().entities.User.delete(context.user.id);
    return { deleted: true };
  });