import { z } from "zod";
import type { BoxDto, CreateBoxDto } from "@/modules/boxes/api/types";

export const BOX_ARTIKUL_REGEX = /^\d{4}-\d{4}$/;

const barcodeItemSchema = z.object({
  value: z.string().trim().min(1, "Штрихкод обов'язковий"),
});

function parseBoxQuant(raw: string): number | null {
  const parsed = Number(raw.trim().replace(",", "."));
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

function parseBoxQuantOrThrow(raw: string): number {
  const parsed = parseBoxQuant(raw);
  if (parsed == null) {
    throw new Error("Фасовка має бути додатним числом");
  }
  return parsed;
}

const quantItemSchema = z.object({
  value: z
    .string()
    .trim()
    .min(1, "Фасовка обов'язкова")
    .refine(
      (raw) => parseBoxQuant(raw) != null,
      "Фасовка має бути додатним числом",
    ),
});

export const boxFormSchema = z
  .object({
    artikul: z
      .string()
      .trim()
      .regex(BOX_ARTIKUL_REGEX, "Артикул має бути у форматі XXXX-XXXX"),
    barcodes: z
      .array(barcodeItemSchema)
      .min(1, "Потрібен хоча б один штрихкод"),
    quants: z.array(quantItemSchema).min(1, "Потрібна хоча б одна фасовка"),
  })
  .superRefine((data, ctx) => {
    const barcodes = data.barcodes.map((item) => item.value.trim());
    if (new Set(barcodes).size !== barcodes.length) {
      ctx.addIssue({
        code: "custom",
        path: ["barcodes"],
        message: "Штрихкоди мають бути унікальними",
      });
    }

    const quants = data.quants
      .map((item) => parseBoxQuant(item.value))
      .filter((value): value is number => value != null);
    if (new Set(quants).size !== quants.length) {
      ctx.addIssue({
        code: "custom",
        path: ["quants"],
        message: "Фасовки мають бути унікальними",
      });
    }
  });

export type BoxFormValues = z.infer<typeof boxFormSchema>;

export const boxFormDefaultValues: BoxFormValues = {
  artikul: "",
  barcodes: [{ value: "" }],
  quants: [{ value: "" }],
};

export function mapBoxToFormValues(box: BoxDto): BoxFormValues {
  return {
    artikul: box.artikul,
    barcodes: box.barcodes.map((value) => ({ value })),
    quants: box.quants.map((value) => ({ value: String(value) })),
  };
}

export function mapBoxFormToDto(values: BoxFormValues): CreateBoxDto {
  return {
    artikul: values.artikul.trim(),
    barcodes: values.barcodes.map((item) => item.value.trim()),
    quants: values.quants.map((item) => parseBoxQuantOrThrow(item.value)),
  };
}
