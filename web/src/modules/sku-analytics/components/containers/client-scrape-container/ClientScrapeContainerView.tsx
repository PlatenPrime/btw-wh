import { Button } from "@/components/ui/button";
import { SurfaceSection } from "@/components/shared/layout";
import type {
  ClientScrapeKonkName,
  ClientScrapeWorkerStatus,
} from "@/lib/client-scrape";
import { iconSize, typography } from "@/lib/typography";
import {
  ClientScrapeKonkCard,
  type ClientScrapeKonkCardProps,
} from "@/modules/sku-analytics/components/cards/client-scrape-konk-card";
import { ClientScrapeExtensionStatus } from "@/modules/sku-analytics/components/elements/client-scrape-extension-status";
import { ClientScrapeRunLog } from "@/modules/sku-analytics/components/elements/client-scrape-run-log";
import type { ClientScrapeLogEntry } from "@/modules/sku-analytics/hooks/useClientScrapeSession";
import { RefreshCw, StopCircle } from "lucide-react";

export interface ClientScrapeQueueCardModel
  extends Omit<
    ClientScrapeKonkCardProps,
    "onStart" | "onStop" | "onRefresh" | "worker" | "pauseLabel"
  > {
  konkName: ClientScrapeKonkName;
}

interface ClientScrapeContainerViewProps {
  extensionAvailable: boolean | null;
  compensateCards: ClientScrapeQueueCardModel[];
  fillCards: ClientScrapeQueueCardModel[];
  workers: Partial<Record<ClientScrapeKonkName, ClientScrapeWorkerStatus>>;
  pauseLabels: Partial<Record<ClientScrapeKonkName, string | null>>;
  logs: ClientScrapeLogEntry[];
  logOpen: boolean;
  logFilter: ClientScrapeKonkName | "all";
  anyRunning: boolean;
  queuesRefreshing: boolean;
  onRecheckExtension: () => void;
  onRefreshQueues: () => void;
  onStopAll: () => void;
  onStartCompensate: (konkName: ClientScrapeKonkName) => void;
  onStartFill: (konkName: ClientScrapeKonkName) => void;
  onStopKonk: (konkName: ClientScrapeKonkName) => void;
  onRefreshCompensate: (konkName: ClientScrapeKonkName) => void;
  onRefreshFill: (konkName: ClientScrapeKonkName) => void;
  onLogOpenChange: (open: boolean) => void;
  onLogFilterChange: (filter: ClientScrapeKonkName | "all") => void;
}

export function ClientScrapeContainerView({
  extensionAvailable,
  compensateCards,
  fillCards,
  workers,
  pauseLabels,
  logs,
  logOpen,
  logFilter,
  anyRunning,
  queuesRefreshing,
  onRecheckExtension,
  onRefreshQueues,
  onStopAll,
  onStartCompensate,
  onStartFill,
  onStopKonk,
  onRefreshCompensate,
  onRefreshFill,
  onLogOpenChange,
  onLogFilterChange,
}: ClientScrapeContainerViewProps) {
  return (
    <div className="grid gap-4">
      <SurfaceSection className="grid gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h2 className={typography.sectionTitle}>Клієнтський зріз</h2>
            <p className={typography.pageDescription}>
              Компенсація missing/−1 і fill груп ідуть у Chrome оператора. Кожен
              конкурент запускається окремо і відкриває свою вкладку.
            </p>
          </div>
          <ClientScrapeExtensionStatus
            extensionAvailable={extensionAvailable}
            onRecheck={onRecheckExtension}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={queuesRefreshing}
            onClick={onRefreshQueues}
          >
            <RefreshCw className={iconSize.ui} />
            Оновити черги
          </Button>
          {anyRunning ? (
            <Button variant="destructive" onClick={onStopAll}>
              <StopCircle className={iconSize.ui} />
              Зупинити все
            </Button>
          ) : null}
        </div>
      </SurfaceSection>

      <section className="grid gap-3">
        <h2 className={typography.sectionTitle}>Компенсація зрізів</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {compensateCards.map((card) => (
            <div key={`compensate-${card.konkName}`} className="min-w-0">
              <ClientScrapeKonkCard
                {...card}
                worker={workers[card.konkName]}
                pauseLabel={pauseLabels[card.konkName] ?? null}
                onStart={() => onStartCompensate(card.konkName)}
                onStop={() => onStopKonk(card.konkName)}
                onRefresh={() => onRefreshCompensate(card.konkName)}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className={typography.sectionTitle}>Fill товарних груп</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {fillCards.map((card) => (
            <div key={`fill-${card.konkName}`} className="min-w-0">
              <ClientScrapeKonkCard
                {...card}
                worker={workers[card.konkName]}
                pauseLabel={pauseLabels[card.konkName] ?? null}
                onStart={() => onStartFill(card.konkName)}
                onStop={() => onStopKonk(card.konkName)}
                onRefresh={() => onRefreshFill(card.konkName)}
              />
            </div>
          ))}
        </div>
      </section>

      <ClientScrapeRunLog
        logs={logs}
        open={logOpen}
        filter={logFilter}
        onOpenChange={onLogOpenChange}
        onFilterChange={onLogFilterChange}
      />
    </div>
  );
}
