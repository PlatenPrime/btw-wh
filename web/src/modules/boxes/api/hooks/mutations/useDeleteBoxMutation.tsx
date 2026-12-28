import { deleteBox } from "@/modules/boxes/api/services/mutations/deleteBox";
import { mapBoxApiError } from "@/modules/boxes/utils/map-box-api-error";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useDeleteBoxMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBox(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["boxes"] });
      queryClient.removeQueries({ queryKey: ["boxes", id] });
      toast.success("Коробку видалено");
    },
    onError: (error: unknown) => {
      toast.error("Помилка видалення коробки", {
        description: mapBoxApiError(error, "Не вдалося видалити коробку"),
      });
    },
  });
}
