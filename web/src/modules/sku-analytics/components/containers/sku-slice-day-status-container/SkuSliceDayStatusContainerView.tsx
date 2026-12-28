import { DetailPanelCard } from "@/components/shared/cards";
import { MetricChip, type IconWellTone } from "@/components/shared/elements";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import type { SkuSliceDayStatusDto } from "@/modules/sku-analytics/api/types";
import { format, isValid, parseISO } from "date-fns";
import { uk } from "date-fns/locale";
import {
  Ban,
  CircleAlert,
  CircleCheck,
  LayoutGrid,
  ListOrdered,
  RefreshCw,
} from "lucide-react";
import type { ReactNode } from "react";

interface SkuSliceDayStatusContainerViewProps {
  data: SkuSliceDayStatusDto;
}

const numberFormat = new Intl.NumberFormat("uk-UA");

function formatIsoDateTime(value?: string): string | null {
  if (!value) return null;
  const parsed = parseISO(value);
  if (!isValid(parsed)) return null;
  return format(parsed, "d MMM yyyy, HH:mm", { locale: uk });
}

function formatCount(value: number | null | undefined): string {
  if (value == null) return "—";
  return numberFormat.format(value);
}

function invalidTone(count: number | null | undefined): IconWellTone {
  if (count == null || count <= 0) return "muted";
  return "warning";
}

function errorTone(count: number | null | undefined): IconWellTone {
  if (count == null || count <= 0) return "muted";
  return "destructive";
}

function CountValue({ value }: { value: string }) {
  return <span className="tabular-nums">{value}</span>;
}

function StatusMetricSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-2">
      <span className={typography.sectionLabel}>{title}</span>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

export function SkuSliceDayStatusContainerView({
  data,
}: SkuSliceDayStatusContainerViewProps) {
  const stats = data.stats;
  const rotation = data.rotationMeta;
  const updatedAt = formatIsoDateTime(data.updatedAt ?? data.createdAt);
  const filled = stats?.filled;
  const showProgress = stats != null && data.pointsTotal > 0 && filled != null;

  return (
    <DetailPanelCard className="gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 className={typography.sectionTitle}>Статус денного прогону</h2>
          {stats?.abortReason ? (
            <Badge variant="destructive">{stats.abortReason}</Badge>
          ) : null}
        </div>
        {updatedAt ? (
          <p className={typography.caption}>Оновлено: {updatedAt}</p>
        ) : null}
      </div>

      {updatedAt ? null : (
        <p className={typography.caption}>
          Метаданих прогону ще немає — можливо збір ще не виконувався.
        </p>
      )}

      {showProgress ? (
        <div className="grid gap-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className={typography.caption}>Заповнення</span>
            <span className={cn(typography.value, "tabular-nums")}>
              {formatCount(filled)} / {formatCount(data.pointsTotal)}
            </span>
          </div>
          <Progress
            value={filled}
            max={data.pointsTotal}
            className="h-2"
            aria-label="Заповнення точок"
          />
        </div>
      ) : null}

      <StatusMetricSection title="Точки">
        <MetricChip
          icon={LayoutGrid}
          tone="info"
          label="Точок усього"
          value={<CountValue value={formatCount(data.pointsTotal)} />}
          className="w-full"
        />
        <MetricChip
          icon={CircleAlert}
          tone={invalidTone(data.pointsInvalid)}
          label="Невалідних точок"
          value={<CountValue value={formatCount(data.pointsInvalid)} />}
          className="w-full"
        />
      </StatusMetricSection>

      <StatusMetricSection title="Збір">
        <MetricChip
          icon={CircleCheck}
          tone={stats ? "success" : "muted"}
          label="Заповнено"
          value={<CountValue value={formatCount(filled)} />}
          className="w-full"
        />
        <MetricChip
          icon={CircleAlert}
          tone={invalidTone(stats?.invalid)}
          label="Невалідних після збору"
          value={<CountValue value={formatCount(stats?.invalid)} />}
          className="w-full"
        />
        <MetricChip
          icon={Ban}
          tone={errorTone(stats?.errorCount)}
          label="Помилок"
          value={<CountValue value={formatCount(stats?.errorCount)} />}
          className="w-full"
        />
      </StatusMetricSection>

      <StatusMetricSection title="Черга">
        <MetricChip
          icon={ListOrdered}
          tone="muted"
          label="На черзі всього"
          value={<CountValue value={formatCount(stats?.dueTotal)} />}
          className="w-full"
        />
        {rotation ? (
          <>
            <MetricChip
              icon={RefreshCw}
              tone="info"
              label="Ротація"
              value={
                <CountValue
                  value={`день ${rotation.dayIndex + 1}/${rotation.cycleDays}`}
                />
              }
              className="w-full"
            />
            <MetricChip
              icon={ListOrdered}
              tone="muted"
              label="На черзі"
              value={<CountValue value={formatCount(rotation.dueCount)} />}
              className="w-full"
            />
          </>
        ) : null}
      </StatusMetricSection>
    </DetailPanelCard>
  );
}
