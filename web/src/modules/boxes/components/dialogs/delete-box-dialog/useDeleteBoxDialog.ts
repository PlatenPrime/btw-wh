import { useDeleteBoxMutation } from "@/modules/boxes/api/hooks/mutations/useDeleteBoxMutation";
import type { BoxDto } from "@/modules/boxes/api/types";

interface UseDeleteBoxDialogProps {
  box: BoxDto;
  onSuccess?: () => void;
}

export function useDeleteBoxDialog({
  box,
  onSuccess,
}: UseDeleteBoxDialogProps) {
  const mutation = useDeleteBoxMutation();
  const isDeleting = mutation.isPending;

  const handleDelete = async () => {
    if (isDeleting) return;
    await mutation.mutateAsync(box._id);
    onSuccess?.();
  };

  return {
    isDeleting,
    handleDelete,
  };
}
