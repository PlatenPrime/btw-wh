import { updateBox } from "@/modules/boxes/api/services/mutations/updateBox";
import type { UpdateBoxDto } from "@/modules/boxes/api/types";
import { mapBoxApiError } from "@/modules/boxes/utils/map-box-api-error";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useUpdateBoxMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBoxDto }) =>
      updateBox({ id, data }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["boxes"] });
      queryClient.invalidateQueries({ queryKey: ["boxes", id] });
      toast.success("Коробку оновлено");
    },
    onError: (error: unknown) => {
      toast.error("Помилка оновлення коробки", {
        description: mapBoxApiError(error, "Не вдалося оновити коробку"),
      });
    },
  });
}
