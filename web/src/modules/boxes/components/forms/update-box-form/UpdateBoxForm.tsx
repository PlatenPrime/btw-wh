import { useOneArtQuery } from "@/modules/arts/api/hooks/queries/useOneArtQuery";
import { useUpdateBoxMutation } from "@/modules/boxes/api/hooks/mutations/useUpdateBoxMutation";
import type { BoxDto } from "@/modules/boxes/api/types";
import { BoxFormFields } from "@/modules/boxes/components/forms/box-form-fields";
import {
  boxFormSchema,
  mapBoxFormToDto,
  mapBoxToFormValues,
  type BoxFormValues,
} from "@/modules/boxes/components/forms/schema";
import { mapBoxApiError } from "@/modules/boxes/utils/map-box-api-error";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

interface UpdateBoxFormProps {
  box: BoxDto;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function UpdateBoxForm({
  box,
  onSuccess,
  onCancel,
}: UpdateBoxFormProps) {
  const form = useForm<BoxFormValues>({
    resolver: zodResolver(boxFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: mapBoxToFormValues(box),
  });

  const artikul = form.watch("artikul");
  const shouldSearchArt = artikul.length === 9;
  const artQuery = useOneArtQuery(shouldSearchArt ? artikul : undefined);
  const mutation = useUpdateBoxMutation();

  useEffect(() => {
    form.reset(mapBoxToFormValues(box));
  }, [box, form]);

  const handleArtikulChange = (value: string) => {
    form.setValue("artikul", value, { shouldValidate: true });
  };

  const onSubmit = async (data: BoxFormValues) => {
    try {
      await mutation.mutateAsync({
        id: box._id,
        data: mapBoxFormToDto(data),
      });
      onSuccess?.();
    } catch (error) {
      form.setError("root", {
        message: mapBoxApiError(error, "Помилка оновлення коробки"),
      });
    }
  };

  return (
    <BoxFormFields
      form={form}
      artikul={artikul}
      onArtikulChange={handleArtikulChange}
      artData={artQuery.data?.data ?? undefined}
      isArtLoading={shouldSearchArt && artQuery.isPending}
      isSubmitting={mutation.isPending}
      submitText="Зберегти"
      submitVariant="edit"
      onSubmit={onSubmit}
      onCancel={onCancel}
    />
  );
}
