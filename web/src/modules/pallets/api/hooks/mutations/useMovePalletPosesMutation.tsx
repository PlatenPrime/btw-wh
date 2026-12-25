import { useMutation, useQueryClient } from "@tanstack/react-query";
import { movePalletPoses } from "@/modules/pallets/api/services/mutations/movePalletPoses";
import type { IPallet } from "@/modules/pallets/api/types";

interface UseMovePalletPosesMutationArgs {
  pallet: IPallet;
}

export function useMovePalletPosesMutation({
  pallet,
}: UseMovePalletPosesMutationArgs) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (targetPalletId: string) =>
      movePalletPoses(pallet._id, targetPalletId),
    onSuccess: (data) => {
      // Инвалидируем source pallet
      queryClient.invalidateQueries({
        queryKey: ["pallet", { title: pallet.title }],
      });
      queryClient.invalidateQueries({
        queryKey: ["row", { rowTitle: pallet.rowData.title }],
      });
      queryClient.invalidateQueries({
        queryKey: ["pallets", { option: "empty" }],
      });
      queryClient.invalidateQueries({
        queryKey: ["poses", { by: "pallet", palletId: pallet._id }],
      });

      // Инвалидируем target pallet и его row, если данные доступны
      if (data.targetPallet) {
        queryClient.invalidateQueries({
          queryKey: ["pallet", { title: data.targetPallet.title }],
        });
        queryClient.invalidateQueries({
          queryKey: ["pallet", { id: data.targetPallet._id }],
        });
        if (data.targetPallet.rowData) {
          queryClient.invalidateQueries({
            queryKey: ["row", { rowTitle: data.targetPallet.rowData.title }],
          });
          queryClient.invalidateQueries({
            queryKey: ["row", { rowId: data.targetPallet.rowData._id }],
          });
        }
        queryClient.invalidateQueries({
          queryKey: [
            "poses",
            { by: "pallet", palletId: data.targetPallet._id },
          ],
        });
        queryClient.invalidateQueries({
          queryKey: ["pallets", { rowId: data.targetPallet.row }],
        });
      }
    },
  });
}
