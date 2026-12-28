import { DetailPanelCard } from "@/components/shared/cards";
import { EntityLabel } from "@/components/shared/entities/entity-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { ClientScrapeMode } from "@/lib/client-scrape";
import { iconSize, typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { ClientScrapeErrorList } from "@/modules/sku-analytics/components/lists/client-scrape-error-list";
import type { ClientScrapeRunState } from "@/modules/sku-analytics/hooks/useClientScrapeSession";
import {
  CLIENT_SCRAPE_NUMBER,
  formatClientScrapeEta,
} from "@/modules/sku-analytics/utils/client-scrape-format";
import { CloudDownload, Loader2, PlayCircle, StopCircle } from "lucide-react";

export type ClientScrapeSliceDayChoice = "open" | "previous";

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
  run: ClientScrapeRunState | undefined;
  pauseLabel: string | null;
  canStart: boolean;
  startDisabledReason: string | null;
  sliceDayChoice?: ClientScrapeSliceDayChoice;
  previousDayAvailable?: boolean;
  dateSwitchDisabled?: boolean;
  onSliceDayChoiceChange?: (choice: ClientScrapeSliceDayChoice) => void;
  onStart: () => void;
  onStop: () => void;
  onRefresh: () => void;
  onOpenErrors: () => void;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid min-w-0 gap-1">
      <span className={typography.label}>{label}</span>
      <span className={cn(typography.value, "truncate tabular-nums")}>
        {value}
      </span>
    </div>
  );
}

function LaneProgress({
  label,
  done,
  total,
  detail,
  eta,
}: {
  label: string;
  done: number;
  total: number;
  detail: string;
  eta?: string;
}) {
  const detailText = detail.trim();

  return (
    <div className="grid min-w-0 gap-1">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <span className={typography.label}>{label}</span>
        <span className={cn(typography.body, "shrink-0 tabular-nums")}>
          {CLIENT_SCRAPE_NUMBER.format(done)}/
          {CLIENT_SCRAPE_NUMBER.format(total)}
        </span>
      </div>
      <div className="flex min-w-0 items-center justify-between gap-2">
        <span
          className={cn(
            typography.caption,
            "block min-h-4 min-w-0 flex-1 truncate",
          )}
          title={detailText || undefined}
        >
          {detailText ? detail : "\u00a0"}
        </span>
        {eta ? (
          <span className={cn(typography.caption, "shrink-0 tabular-nums")}>
            ETA {eta}
          </span>
        ) : null}
      </div>
      <Progress value={done} max={Math.max(total, 1)} className="h-2" />
    </div>
  );
}

function SliceDaySwitch({
  sliceDayChoice,
  previousDayAvailable,
  dateSwitchDisabled,
  onSliceDayChoiceChange,
}: {
  sliceDayChoice: ClientScrapeSliceDayChoice;
  previousDayAvailable: boolean;
  dateSwitchDisabled: boolean;
  onSliceDayChoiceChange?: (choice: ClientScrapeSliceDayChoice) => void;
}) {
  const showSwitch = previousDayAvailable && Boolean(onSliceDayChoiceChange);

  return (
    <div
      className={cn(
        "flex min-h-8 flex-wrap gap-2",
        !showSwitch && "pointer-events-none invisible",
      )}
      aria-hidden={!showSwitch}
    >
      <Button
        variant={sliceDayChoice === "open" ? "default" : "outline"}
        size="sm"
        disabled={!showSwitch || dateSwitchDisabled}
        tabIndex={showSwitch ? undefined : -1}
        onClick={() => onSliceDayChoiceChange?.("open")}
      >
        Відкритий зріз
      </Button>
      <Button
        variant={sliceDayChoice === "previous" ? "default" : "outline"}
        size="sm"
        disabled={!showSwitch || dateSwitchDisabled}
        tabIndex={showSwitch ? undefined : -1}
        onClick={() => onSliceDayChoiceChange?.("previous")}
      >
        Попередній день
      </Button>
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
  run,
  pauseLabel,
  canStart,
  startDisabledReason,
  sliceDayChoice = "open",
  previousDayAvailable = false,
  dateSwitchDisabled = false,
  onSliceDayChoiceChange,
  onStart,
  onStop,
  onRefresh,
  onOpenErrors,
}: ClientScrapeKonkCardProps) {
  const isThisMode = Boolean(run && run.mode === mode);
  const isBusy = Boolean(isThisMode && (run?.running || run?.starting));
  const total = isThisMode && run && run.total > 0 ? run.total : pendingCount;
  const done = isThisMode && run ? run.saved + run.skipped + run.error : 0;
  const workMs = isThisMode && run ? run.workMs : 0;
  const saved = isThisMode && run ? run.saved : 0;
  const skipped = isThisMode && run ? run.skipped : 0;
  const errors = isThisMode && run ? run.errors.length : 0;
  const scraped = isThisMode && run ? run.scraped : 0;
  const remaining =
    isThisMode && run?.running
      ? mode === "compensate"
        ? Math.max(0, total - scraped)
        : run.remaining
      : pendingCount;
  const scrapeIndex = isThisMode && run ? run.scrapeIndex : 0;
  const writeDone = saved + skipped;
  const writePending = isThisMode && run ? run.writePending : 0;
  const writeInFlightCount = isThisMode && run ? run.writeInFlightCount : 0;
  const writesCatchingUp = Boolean(
    isBusy &&
    mode === "compensate" &&
    run &&
    scraped >= total &&
    (run.writePending > 0 || run.writeInFlight),
  );
  const scrapeDetail =
    isBusy && run
      ? [
          scrapeIndex > 0
            ? `${CLIENT_SCRAPE_NUMBER.format(scrapeIndex)} з ${CLIENT_SCRAPE_NUMBER.format(total)}`
            : null,
          run.currentTitle.trim() || null,
        ]
          .filter(Boolean)
          .join(" · ")
      : "";
  const writeDetail =
    isBusy && run
      ? [
          run.writeInFlight && run.writeTitle.trim() ? run.writeTitle : null,
          writeInFlightCount > 0
            ? `у записі ${CLIENT_SCRAPE_NUMBER.format(writeInFlightCount)}`
            : null,
          writePending > 0
            ? `у черзі ${CLIENT_SCRAPE_NUMBER.format(writePending)}`
            : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : "";
  const currentTitle =
    isBusy && run?.currentTitle ? run.currentTitle : "\u00a0";
  const statusText =
    isBusy && run?.captchaWaiting
      ? "Розв’яжіть капчу у вкладці конкурента"
      : isBusy && pauseLabel
        ? `Пауза 429: ${pauseLabel}`
        : writesCatchingUp
          ? "Зняття завершено, запис ще доганяє"
          : startDisabledReason && !isBusy
            ? startDisabledReason
            : pendingLabel;

  return (
    <DetailPanelCard className="flex h-full min-w-0 flex-col gap-3 overflow-hidden">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="grid min-w-0 flex-1 gap-1 overflow-hidden">
          <EntityLabel
            imageUrl={imageUrl}
            title={title}
            fallbackLabel={fallbackLabel}
            imageSize="sm"
            className={cn(typography.gridTitle, "min-w-0")}
          />
          <p className={cn(typography.caption, "truncate")}>
            {[dateLabel, rotationLabel].filter(Boolean).join(" · ") ||
              (mode === "fill" ? "Заповнення груп" : "Компенсація зрізу")}
          </p>
        </div>
        <div className="flex h-6 shrink-0 items-start">
          {isBusy && run?.captchaWaiting ? (
            <Badge variant="warning">Капча</Badge>
          ) : isBusy && pauseLabel ? (
            <Badge variant="warning">Пауза 429</Badge>
          ) : writesCatchingUp ? (
            <Badge variant="info">Запис</Badge>
          ) : isBusy ? (
            <Badge variant="info">Йде</Badge>
          ) : pendingCount === 0 && !loadError ? (
            <Badge variant="success">Порожньо</Badge>
          ) : (
            <Badge variant="outline">Очікує</Badge>
          )}
        </div>
      </div>

      {mode === "compensate" ? (
        <SliceDaySwitch
          sliceDayChoice={sliceDayChoice}
          previousDayAvailable={previousDayAvailable}
          dateSwitchDisabled={dateSwitchDisabled}
          onSliceDayChoiceChange={onSliceDayChoiceChange}
        />
      ) : null}

      <p
        className={cn(
          typography.body,
          "text-destructive min-h-5 truncate",
          !loadError && "invisible",
        )}
      >
        Не вдалося завантажити чергу.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <Stat
          label="Залишилось"
          value={`${CLIENT_SCRAPE_NUMBER.format(remaining)} / ${CLIENT_SCRAPE_NUMBER.format(total)}`}
        />
        <Stat
          label={mode === "fill" ? "Готово груп" : "Записано"}
          value={CLIENT_SCRAPE_NUMBER.format(saved)}
        />
        <Stat
          label={mode === "fill" ? "Сторінка" : "Пропущено"}
          value={CLIENT_SCRAPE_NUMBER.format(
            mode === "fill" ? (isThisMode && run ? run.pageIndex : 0) : skipped,
          )}
        />
        <Stat label="Помилки" value={CLIENT_SCRAPE_NUMBER.format(errors)} />
      </div>

      {mode === "compensate" ? (
        <div className="grid min-w-0 gap-3">
          <LaneProgress
            label="Зняття"
            done={isBusy || scraped > 0 ? scraped : 0}
            total={total}
            detail={scrapeDetail}
            eta={formatClientScrapeEta(
              Math.max(0, total - scraped),
              scraped,
              workMs,
            )}
          />
          <LaneProgress
            label="Запис"
            done={writeDone}
            total={total}
            detail={writeDetail}
          />
        </div>
      ) : (
        <div className="grid min-w-0 gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className={cn(typography.body, "tabular-nums")}>
              {CLIENT_SCRAPE_NUMBER.format(done)}/
              {CLIENT_SCRAPE_NUMBER.format(total)}
            </span>
          </div>
          <span
            className={cn(typography.caption, "block min-h-4 min-w-0 truncate")}
            title={currentTitle.trim() ? currentTitle : undefined}
          >
            {currentTitle}
          </span>
          <Progress value={done} max={Math.max(total, 1)} className="h-2" />
        </div>
      )}

      <p
        className={cn(typography.caption, "min-h-4 truncate")}
        title={statusText}
      >
        {statusText}
      </p>

      <div className="mt-auto flex flex-wrap gap-2">
        {isBusy && run?.running ? (
          <Button variant="destructive" onClick={onStop}>
            <StopCircle className={iconSize.ui} />
            Зупинити
          </Button>
        ) : (
          <Button
            variant="default"
            disabled={!canStart || Boolean(run?.starting)}
            onClick={onStart}
          >
            {run?.starting && run.mode === mode ? (
              <Loader2 className={cn(iconSize.ui, "animate-spin")} />
            ) : (
              <PlayCircle className={iconSize.ui} />
            )}
            {mode === "fill" ? "Запустити fill" : "Запустити"}
          </Button>
        )}
        <Button variant="outline" disabled={isBusy} onClick={onRefresh}>
          <CloudDownload className={iconSize.ui} />
          Оновити чергу
        </Button>
        <ClientScrapeErrorList errorCount={errors} onOpen={onOpenErrors} />
      </div>
    </DetailPanelCard>
  );
}
