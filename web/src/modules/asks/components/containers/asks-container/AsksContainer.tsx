import { useListViewMode } from "@/hooks/useListViewMode";
import { type GetAsksByDateResponse } from "@/modules/asks/api/types/dto";
import { AsksContainerView } from "@/modules/asks/components/containers/asks-container/AsksContainerView.tsx";
import { addDays, subDays } from "date-fns";

interface AsksContainerProps {
  data: GetAsksByDateResponse;
  isFetching: boolean;
  selectedDate: Date;
  setDate: (date: Date) => void;
}

export function AsksContainer({
  data,
  isFetching,
  selectedDate,
  setDate,
}: AsksContainerProps) {
  const { viewMode, setViewMode } = useListViewMode("asks");

  const handlePreviousDay = () => {
    setDate(subDays(selectedDate, 1));
  };

  const handleNextDay = () => {
    setDate(addDays(selectedDate, 1));
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setDate(date);
    }
  };

  return (
    <AsksContainerView
      selectedDate={selectedDate}
      data={data}
      isFetching={isFetching}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      onPreviousDay={handlePreviousDay}
      onNextDay={handleNextDay}
      onDateSelect={handleDateSelect}
    />
  );
}
