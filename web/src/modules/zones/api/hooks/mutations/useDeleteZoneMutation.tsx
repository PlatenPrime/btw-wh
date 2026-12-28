import { deleteZone } from "@/modules/zones/api/services/mutations/deleteZone";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useDeleteZoneMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteZone,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["zones"] });
      queryClient.removeQueries({ queryKey: ["zones", id] });
      // Инвалидируем segs и blocks, так как зона может быть связана с сегментом
      queryClient.invalidateQueries({ queryKey: ["segs"] });
      queryClient.invalidateQueries({ queryKey: ["blocks"] });
      toast.success("Зону видалено");
    },
    onError: (error: Error) => {
      toast.error("Помилка видалення зони", {
        description: error.message,
      });
    },
  });
}
