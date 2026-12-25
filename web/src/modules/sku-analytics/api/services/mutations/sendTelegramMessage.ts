import { apiClient } from "@/lib/apiClient";

export type TelegramChatDestination =
  | "platen"
  | "defs"
  | "analytics"
  | "warehouse"
  | "kasa";

export type TelegramDestination = TelegramChatDestination | "user";

export type SendTelegramMessageBody =
  | {
      destination: TelegramChatDestination;
      message: string;
    }
  | {
      destination: "user";
      message: string;
      username: string;
    };

export interface SendTelegramMessageResponseDto {
  message: string;
  data: {
    destination: string;
    chunkCount: number;
    username?: string;
  };
}

/** POST /api/telegram/send — ручна відправка в іменований чат або користувачу. */
export async function sendTelegramMessage(
  body: SendTelegramMessageBody,
): Promise<SendTelegramMessageResponseDto> {
  const res = await apiClient.post<SendTelegramMessageResponseDto>(
    "telegram/send",
    body,
  );
  return res.data;
}
