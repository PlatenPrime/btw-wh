import { upsertZones } from "@/modules/zones/api/services/mutations/upsertZones";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useUpsertZonesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertZones,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["zones"] });
      // Инвалидируем segs и blocks, так как зоны могут быть связаны с сегментами
      queryClient.invalidateQueries({ queryKey: ["segs"] });
      queryClient.invalidateQueries({ queryKey: ["blocks"] });
      toast.success("Масове створення/оновлення завершено", {
        description: `Створено: ${data.result.upsertedCount}, Оновлено: ${data.result.modifiedCount}`,
      });
    },
    onError: (error: Error) => {
      toast.error("Помилка масового створення/оновлення зон", {
        description: error.message,
      });
    },
  });
}
