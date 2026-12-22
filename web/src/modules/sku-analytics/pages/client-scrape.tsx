import { SidebarInsetLayout } from "@/components/layout/sidebar-inset-layout/SidebarInsetLayout";
import { ClientScrapeFetcher } from "@/modules/sku-analytics/components/fetchers/client-scrape-fetcher";

export function ClientScrape() {
  return (
    <SidebarInsetLayout headerText="Клієнтський зріз">
      <div className="grid gap-4 p-2">
        <ClientScrapeFetcher />
      </div>
    </SidebarInsetLayout>
  );
}
