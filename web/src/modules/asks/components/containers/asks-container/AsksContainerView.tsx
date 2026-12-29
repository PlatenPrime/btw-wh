import { ListViewModeToggle } from "@/components/shared/controls";
import { DateNavigation } from "@/components/shared/date/date-navigation/DateNavigation";
import { SurfaceSection } from "@/components/shared/layout";
import type { GetAsksByDateResponse } from "@/modules/asks/api/types/dto";
import { AsksList } from "@/modules/asks/components/lists/asks-list/AsksList";
import { AsksTable } from "@/modules/asks/components/tables/asks-table";
import type { ListViewMode } from "@/types/list-view-mode";

interface AsksContainerViewProps {
  selectedDate: Date;
  data: GetAsksByDateResponse;
  isFetching: boolean;
  viewMode: ListViewMode;
  onViewModeChange: (mode: ListViewMode) => void;
  onPreviousDay: () => void;
  onNextDay: () => void;
  onDateSelect: (date: Date | undefined) => void;
}

export function AsksContainerView({
  selectedDate,
  data,
  isFetching,
  viewMode,
  onViewModeChange,
  onPreviousDay,
  onNextDay,
  onDateSelect,
}: AsksContainerViewProps) {
  return (
    <main className="grid gap-2">
      <SurfaceSection className="grid gap-2 lg:grid-cols-2">
        <DateNavigation
          selectedDate={selectedDate}
          onPreviousDay={onPreviousDay}
          onNextDay={onNextDay}
          onDateSelect={onDateSelect}
        />

        <div className="flex w-full items-center justify-end gap-2">
          <p className="text-foreground font-medium">
            {data.completedCount + data.rejectedCount}/{data.count}
          </p>
          <ListViewModeToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      </SurfaceSection>

      <SurfaceSection className={isFetching ? "opacity-50" : ""}>
        {viewMode === "table" ? (
          <AsksTable asks={data.data} selectedDate={selectedDate} />
        ) : (
          <AsksList data={data} selectedDate={selectedDate} />
        )}
      </SurfaceSection>
    </main>
  );
}
