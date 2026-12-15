import { queryOptions } from "@tanstack/react-query";
import { listBusinesses } from "@/lib/server-fns";

// One directory query for the whole app: the loaders ensure it, the screens read
// it from the cache, so switching tabs never refetches the full list again.
export const businessesQuery = queryOptions({
  queryKey: ["businesses"],
  queryFn: () => listBusinesses(),
  staleTime: 5 * 60_000,
});