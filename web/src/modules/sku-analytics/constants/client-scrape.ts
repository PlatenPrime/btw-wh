import type { ClientIngestKonkName } from "@/modules/sku-analytics/api/types";

export const CLIENT_SCRAPE_KONKS: ClientIngestKonkName[] = [
  "air",
  "balun",
  "dojdevik",
];

export const CLIENT_SCRAPE_KONK_LABEL: Record<ClientIngestKonkName, string> = {
  air: "Air",
  balun: "Balun",
  dojdevik: "Dojdevik",
};

export const CLIENT_SCRAPE_ERROR_LIST_LIMIT = 50;
export const CLIENT_SCRAPE_WRITE_CONCURRENCY = 4;
