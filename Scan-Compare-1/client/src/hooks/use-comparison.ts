import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

// GET /api/comparison
export function useComparison() {
  return useQuery({
    queryKey: [api.comparison.get.path],
    queryFn: async () => {
      const res = await fetch(api.comparison.get.path);
      if (!res.ok) throw new Error("Failed to fetch comparison data");
      return api.comparison.get.responses[200].parse(await res.json());
    },
    // Refresh often to show live updates during scanning
    refetchInterval: 2000, 
  });
}
