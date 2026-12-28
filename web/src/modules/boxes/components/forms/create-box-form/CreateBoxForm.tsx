import { useOneArtQuery } from "@/modules/arts/api/hooks/queries/useOneArtQuery";
import { useCreateBoxMutation } from "@/modules/boxes/api/hooks/mutations/useCreateBoxMutation";
import { BoxFormFields } from "@/modules/boxes/components/forms/box-form-fields";
import {
  boxFormDefaultValues,
  boxFormSchema,
  mapBoxFormToDto,
  type BoxFormValues,
} from "@/modules/boxes/components/forms/schema";
import { mapBoxApiError } from "@/modules/boxes/utils/map-box-api-error";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

interface CreateBoxFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function CreateBoxForm({ onSuccess, onCancel }: CreateBoxFormProps) {
  const form = useForm<BoxFormValues>({
    resolver: zodResolver(boxFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: boxFormDefaultValues,
  });

  const artikul = form.watch("artikul");
  const shouldSearchArt = artikul.length === 9;
  const artQuery = useOneArtQuery(shouldSearchArt ? artikul : undefined);
  const mutation = useCreateBoxMutation();

  const handleArtikulChange = (value: string) => {
    form.setValue("artikul", value, { shouldValidate: true });
  };

  const onSubmit = async (data: BoxFormValues) => {
    try {
      await mutation.mutateAsync(mapBoxFormToDto(data));
      form.reset(boxFormDefaultValues);
      onSuccess?.();
    } catch (error) {
      form.setError("root", {
        message: mapBoxApiError(error, "Помилка створення коробки"),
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
      submitText="Створити"
      submitVariant="success"
      onSubmit={onSubmit}
      onCancel={onCancel}
    />
  );
}
