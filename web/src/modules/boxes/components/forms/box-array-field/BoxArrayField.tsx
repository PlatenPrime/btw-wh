import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { typography } from "@/lib/typography";
import { Plus, Trash2 } from "lucide-react";
import type {
  FieldArrayPath,
  FieldValues,
  UseFormReturn,
} from "react-hook-form";
import { useFieldArray } from "react-hook-form";

interface BoxArrayFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: FieldArrayPath<T>;
  label: string;
  addLabel: string;
  placeholder: string;
  disabled?: boolean;
  inputMode?: "text" | "decimal";
  error?: string;
}

export function BoxArrayField<T extends FieldValues>({
  form,
  name,
  label,
  addLabel,
  placeholder,
  disabled = false,
  inputMode = "text",
  error,
}: BoxArrayFieldProps<T>) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name,
  });

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label className={typography.formLabel}>{label}</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ value: "" } as never)}
          disabled={disabled}
        >
          <Plus className="size-4" />
          {addLabel}
        </Button>
      </div>
      <div className="grid gap-2">
        {fields.map((field, index) => {
          const fieldError = form.getFieldState(
            `${String(name)}.${index}.value` as never,
          ).error?.message;

          return (
            <div key={field.id} className="grid gap-1">
              <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                <Input
                  {...form.register(`${String(name)}.${index}.value` as never)}
                  placeholder={placeholder}
                  disabled={disabled}
                  inputMode={inputMode}
                  className={fieldError ? "border-destructive" : ""}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(index)}
                  disabled={disabled || fields.length <= 1}
                  aria-label={`Видалити ${label.toLowerCase()} ${index + 1}`}
                >
                  <Trash2 className="text-destructive size-4" />
                </Button>
              </div>
              {fieldError ? (
                <p className={typography.formError}>{fieldError}</p>
              ) : null}
            </div>
          );
        })}
      </div>
      {error ? <p className={typography.formError}>{error}</p> : null}
    </div>
  );
}
