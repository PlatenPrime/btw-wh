import { DetailPanelCard } from "@/components/shared/cards";
import { EntityLabel } from "@/components/shared/entities/entity-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { ClientScrapeMode, ClientScrapeWorkerStatus } from "@/lib/client-scrape";
import { iconSize, typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { CLIENT_SCRAPE_NUMBER } from "@/modules/sku-analytics/utils/client-scrape-format";
import { CloudDownload, PlayCircle, StopCircle } from "lucide-react";

export interface ClientScrapeKonkCardProps {
  title: string;
  fallbackLabel: string;
  imageUrl?: string | null;
  mode: ClientScrapeMode;
  pendingCount: number;
  pendingLabel: string;
  dateLabel?: string | null;
  rotationLabel?: string | null;
  loadError: boolean;
  worker: ClientScrapeWorkerStatus | undefined;
  pauseLabel: string | null;
  canStart: boolean;
  startDisabledReason: string | null;
  onStart: () => void;
  onStop: () => void;
  onRefresh: () => void;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <span className={typography.label}>{label}</span>
      <span className={cn(typography.value, "tabular-nums")}>{value}</span>
    </div>
  );
}

export function ClientScrapeKonkCard({
  title,
  fallbackLabel,
  imageUrl,
  mode,
  pendingCount,
  pendingLabel,
  dateLabel,
  rotationLabel,
  loadError,
  worker,
  pauseLabel,
  canStart,
  startDisabledReason,
  onStart,
  onStop,
  onRefresh,
}: ClientScrapeKonkCardProps) {
  const isThisModeRunning = Boolean(worker?.running && worker.mode === mode);
  const processed = worker && worker.mode === mode ? worker.index : 0;
  const total = worker && worker.mode === mode && worker.total > 0
    ? worker.total
    : pendingCount;
  const saved = worker && worker.mode === mode ? worker.saved : 0;
  const skipped = worker && worker.mode === mode ? worker.skipped : 0;
  const errors = worker && worker.mode === mode ? worker.error : 0;
  const currentTitle =
    isThisModeRunning && worker?.currentTitle ? worker.currentTitle : null;

  return (
    <DetailPanelCard className="grid min-w-0 gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="grid min-w-0 gap-1">
          <EntityLabel
            imageUrl={imageUrl}
            title={title}
            fallbackLabel={fallbackLabel}
            imageSize="sm"
            className={typography.gridTitle}
          />
          <p className={typography.caption}>
            {[dateLabel, rotationLabel].filter(Boolean).join(" · ") ||
              (mode === "fill" ? "Fill груп" : "Компенсація зрізу")}
          </p>
        </div>
        {isThisModeRunning ? (
          <Badge variant="info">Йде</Badge>
        ) : pendingCount === 0 && !loadError ? (
          <Badge variant="success">Порожньо</Badge>
        ) : (
          <Badge variant="outline">Очікує</Badge>
        )}
      </div>

      {loadError ? (
        <p className={cn(typography.body, "text-destructive")}>
          Не вдалося завантажити чергу.
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <Stat
          label={pendingLabel}
          value={CLIENT_SCRAPE_NUMBER.format(pendingCount)}
        />
        <Stat
          label={mode === "fill" ? "Готово груп" : "Записано"}
          value={CLIENT_SCRAPE_NUMBER.format(saved)}
        />
        <Stat
          label={mode === "fill" ? "Сторінка" : "Пропущено"}
          value={CLIENT_SCRAPE_NUMBER.format(
            mode === "fill" ? (worker?.mode === "fill" ? worker.pageIndex : 0) : skipped,
          )}
        />
        <Stat label="Помилки" value={CLIENT_SCRAPE_NUMBER.format(errors)} />
      </div>

      <div className="grid min-w-0 gap-1">
        <span className={cn(typography.body, "tabular-nums")}>
          {CLIENT_SCRAPE_NUMBER.format(processed)}/
          {CLIENT_SCRAPE_NUMBER.format(total)}
        </span>
        {currentTitle ? (
          <span
            className={cn(typography.caption, "block min-w-0 truncate")}
            title={currentTitle}
          >
            {currentTitle}
          </span>
        ) : null}
        <Progress value={processed} max={Math.max(total, 1)} className="h-2" />
      </div>

      {isThisModeRunning && pauseLabel ? (
        <p className={cn(typography.body, "text-warning-foreground")}>
          Пауза 429: {pauseLabel}
        </p>
      ) : null}

      {startDisabledReason && !isThisModeRunning ? (
        <p className={typography.caption}>{startDisabledReason}</p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {isThisModeRunning ? (
          <Button variant="destructive" onClick={onStop}>
            <StopCircle className={iconSize.ui} />
            Зупинити
          </Button>
        ) : (
          <Button variant="default" disabled={!canStart} onClick={onStart}>
            <PlayCircle className={iconSize.ui} />
            {mode === "fill" ? "Запустити fill" : "Запустити"}
          </Button>
        )}
        <Button
          variant="outline"
          disabled={isThisModeRunning}
          onClick={onRefresh}
        >
          <CloudDownload className={iconSize.ui} />
          Оновити чергу
        </Button>
      </div>
    </DetailPanelCard>
  );
}
