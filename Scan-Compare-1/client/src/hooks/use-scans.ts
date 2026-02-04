import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type InsertScannedItem } from "@shared/schema";

// GET /api/scans
export function useScans() {
  return useQuery({
    queryKey: [api.scans.list.path],
    queryFn: async () => {
      const res = await fetch(api.scans.list.path);
      if (!res.ok) throw new Error("Failed to fetch scans");
      return api.scans.list.responses[200].parse(await res.json());
    },
  });
}

// POST /api/scans
export function useAddScan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertScannedItem) => {
      // Validate with schema first
      const validated = api.scans.create.input.parse(data);
      
      const res = await fetch(api.scans.create.path, {
        method: api.scans.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to submit scan");
      }
      
      return api.scans.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scans.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.comparison.get.path] });
    },
  });
}

// DELETE /api/scans
export function useClearScans() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.scans.clear.path, {
        method: api.scans.clear.method,
      });
      if (!res.ok) throw new Error("Failed to clear scans");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scans.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.comparison.get.path] });
    },
  });
}
