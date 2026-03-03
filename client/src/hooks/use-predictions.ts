import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { RunPredictionRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function usePredictions() {
  return useQuery({
    queryKey: [api.predictions.list.path],
    queryFn: async () => {
      const res = await fetch(api.predictions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch predictions");
      const data = await res.json();
      return api.predictions.list.responses[200].parse(data);
    },
  });
}

export function useRunPrediction() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: RunPredictionRequest) => {
      const res = await fetch(api.predictions.run.path, {
        method: api.predictions.run.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Failed to run ensemble model prediction");
      }
      const json = await res.json();
      return api.predictions.run.responses[201].parse(json);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.predictions.list.path] });
      toast({
        title: "Analysis Complete",
        description: "The ensemble model has successfully processed the dataset.",
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}
