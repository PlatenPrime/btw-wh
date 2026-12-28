import { createZone } from "@/modules/zones/api/services/mutations/createZone";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useCreateZoneMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createZone,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["zones"] });
      // Инвалидируем segs и blocks, так как зона может быть связана с сегментом
      queryClient.invalidateQueries({ queryKey: ["segs"] });
      queryClient.invalidateQueries({ queryKey: ["blocks"] });
      toast.success("Зону створено");
    },
    onError: (error: Error) => {
      toast.error("Помилка створення зони", {
        description: error.message,
      });
    },
  });
}
