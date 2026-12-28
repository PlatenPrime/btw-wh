import { Button } from "@/components/ui/button";
import { SurfaceSection } from "@/components/shared/layout";
import type { ClientScrapeKonkName } from "@/lib/client-scrape";
import { iconSize, typography } from "@/lib/typography";
import {
  ClientScrapeKonkCard,
  type ClientScrapeKonkCardProps,
  type ClientScrapeSliceDayChoice,
} from "@/modules/sku-analytics/components/cards/client-scrape-konk-card";
import { ClientScrapeErrorsDialog } from "@/modules/sku-analytics/components/dialogs/client-scrape-errors-dialog";
import { ClientScrapeExtensionStatus } from "@/modules/sku-analytics/components/elements/client-scrape-extension-status";
import type {
  ClientScrapeErrorItem,
  ClientScrapeRunState,
} from "@/modules/sku-analytics/hooks/useClientScrapeSession";
import { RefreshCw, StopCircle } from "lucide-react";

export interface ClientScrapeQueueCardModel extends Omit<
  ClientScrapeKonkCardProps,
  | "onStart"
  | "onStop"
  | "onRefresh"
  | "onOpenErrors"
  | "onSliceDayChoiceChange"
  | "run"
  | "pauseLabel"
> {
  konkName: ClientScrapeKonkName;
}

interface ClientScrapeContainerViewProps {
  extensionAvailable: boolean | null;
  compensateCards: ClientScrapeQueueCardModel[];
  fillCards: ClientScrapeQueueCardModel[];
  runs: Partial<Record<ClientScrapeKonkName, ClientScrapeRunState>>;
  pauseLabels: Partial<Record<ClientScrapeKonkName, string | null>>;
  anyRunning: boolean;
  queuesRefreshing: boolean;
  errorsDialogOpen: boolean;
  errorsDialogTitle: string;
  errorsDialogItems: ClientScrapeErrorItem[];
  errorsDialogDisabled: boolean;
  onRecheckExtension: () => void;
  onRefreshQueues: () => void;
  onStopAll: () => void;
  onStartCompensate: (konkName: ClientScrapeKonkName) => void;
  onStartFill: (konkName: ClientScrapeKonkName) => void;
  onStopKonk: (konkName: ClientScrapeKonkName) => void;
  onOpenCompensateErrors: (konkName: ClientScrapeKonkName) => void;
  onOpenFillErrors: (konkName: ClientScrapeKonkName) => void;
  onErrorsDialogOpenChange: (open: boolean) => void;
  onRetryDialogItem: (id: string) => void;
  onRetryDialogErrors: () => void;
  onSliceDayChoiceChange: (
    konkName: ClientScrapeKonkName,
    choice: ClientScrapeSliceDayChoice,
  ) => void;
  onRefreshCompensate: (konkName: ClientScrapeKonkName) => void;
  onRefreshFill: (konkName: ClientScrapeKonkName) => void;
}

export function ClientScrapeContainerView({
  extensionAvailable,
  compensateCards,
  fillCards,
  runs,
  pauseLabels,
  anyRunning,
  queuesRefreshing,
  errorsDialogOpen,
  errorsDialogTitle,
  errorsDialogItems,
  errorsDialogDisabled,
  onRecheckExtension,
  onRefreshQueues,
  onStopAll,
  onStartCompensate,
  onStartFill,
  onStopKonk,
  onOpenCompensateErrors,
  onOpenFillErrors,
  onErrorsDialogOpenChange,
  onRetryDialogItem,
  onRetryDialogErrors,
  onSliceDayChoiceChange,
  onRefreshCompensate,
  onRefreshFill,
}: ClientScrapeContainerViewProps) {
  return (
    <div className="grid gap-4">
      <SurfaceSection className="grid gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className={typography.pageDescription}>
            Чергу веде ця вкладка: розширення знімає HTML і cart, запис на
            сервер іде паралельно. Залиште пульт відкритим. Кожен конкурент
            запускається окремо.
          </p>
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
        <div className="grid items-stretch gap-3 md:grid-cols-3">
          {compensateCards.map((card) => (
            <div key={`compensate-${card.konkName}`} className="h-full min-w-0">
              <ClientScrapeKonkCard
                {...card}
                run={runs[card.konkName]}
                pauseLabel={pauseLabels[card.konkName] ?? null}
                onStart={() => onStartCompensate(card.konkName)}
                onStop={() => onStopKonk(card.konkName)}
                onRefresh={() => onRefreshCompensate(card.konkName)}
                onOpenErrors={() => onOpenCompensateErrors(card.konkName)}
                onSliceDayChoiceChange={(choice) =>
                  onSliceDayChoiceChange(card.konkName, choice)
                }
              />
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className={typography.sectionTitle}>Заповнення товарних груп</h2>
        <div className="grid items-stretch gap-3 md:grid-cols-3">
          {fillCards.map((card) => (
            <div key={`fill-${card.konkName}`} className="h-full min-w-0">
              <ClientScrapeKonkCard
                {...card}
                run={runs[card.konkName]}
                pauseLabel={pauseLabels[card.konkName] ?? null}
                onStart={() => onStartFill(card.konkName)}
                onStop={() => onStopKonk(card.konkName)}
                onRefresh={() => onRefreshFill(card.konkName)}
                onOpenErrors={() => onOpenFillErrors(card.konkName)}
              />
            </div>
          ))}
        </div>
      </section>

      <ClientScrapeErrorsDialog
        open={errorsDialogOpen}
        title={errorsDialogTitle}
        errors={errorsDialogItems}
        disabled={errorsDialogDisabled}
        onOpenChange={onErrorsDialogOpenChange}
        onRetryItem={onRetryDialogItem}
        onRetryAll={onRetryDialogErrors}
      />
    </div>
  );
}
