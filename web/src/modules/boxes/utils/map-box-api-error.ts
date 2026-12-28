import type { AxiosError } from "axios";

interface BoxApiErrorBody {
  message?: string;
  errors?: Array<{
    path?: Array<string | number>;
    message?: string;
  }>;
}

const BOX_API_MESSAGE_UK: Record<string, string> = {
  "Art not found": "Артикул не знайдено",
  "Barcode already exists": "Такий штрихкод уже зайнятий",
  "Box not found": "Коробку не знайдено",
  "Validation error": "Помилка валідації",
  "Invalid query parameters": "Некоректні параметри запиту",
  "Server error": "Помилка сервера",
  "Invalid box ID format": "Некоректний ідентифікатор коробки",
  "Artikul must match format XXXX-XXXX": "Артикул має бути у форматі XXXX-XXXX",
  "Barcode is required": "Штрихкод обов'язковий",
  "At least one barcode is required": "Потрібен хоча б один штрихкод",
  "Barcodes must be unique": "Штрихкоди мають бути унікальними",
  "Quant must be positive": "Фасовка має бути додатним числом",
  "At least one quant is required": "Потрібна хоча б одна фасовка",
  "Quants must be unique": "Фасовки мають бути унікальними",
};

function mapBoxApiMessage(message: string): string {
  return BOX_API_MESSAGE_UK[message] ?? message;
}

const isAxiosError = (error: unknown): error is AxiosError<BoxApiErrorBody> =>
  Boolean(error && typeof error === "object" && "isAxiosError" in error);

export function mapBoxApiError(error: unknown, fallback: string): string {
  if (!isAxiosError(error)) {
    if (error instanceof Error && error.message.trim()) {
      return mapBoxApiMessage(error.message);
    }
    return fallback;
  }

  const status = error.response?.status;
  const data = error.response?.data;
  const apiMessage = data?.message?.trim();

  if (data?.errors && data.errors.length > 0) {
    const validationMessages = data.errors
      .map((item) => item.message?.trim())
      .filter((message): message is string => Boolean(message))
      .map(mapBoxApiMessage)
      .join(", ");
    if (validationMessages) {
      return validationMessages;
    }
  }

  if (apiMessage && BOX_API_MESSAGE_UK[apiMessage]) {
    return BOX_API_MESSAGE_UK[apiMessage];
  }

  if (status === 404) {
    return apiMessage && /art/i.test(apiMessage)
      ? "Артикул не знайдено"
      : "Коробку не знайдено";
  }

  if (status === 409) {
    return "Такий штрихкод уже зайнятий";
  }

  if (apiMessage) {
    return mapBoxApiMessage(apiMessage);
  }

  return fallback;
}
