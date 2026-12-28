import { createBox } from "@/modules/boxes/api/services/mutations/createBox";
import { mapBoxApiError } from "@/modules/boxes/utils/map-box-api-error";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useCreateBoxMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBox,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boxes"] });
      toast.success("Коробку створено");
    },
    onError: (error: unknown) => {
      toast.error("Помилка створення коробки", {
        description: mapBoxApiError(error, "Не вдалося створити коробку"),
      });
    },
  });
}
