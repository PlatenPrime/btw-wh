import { getParam } from "@/utils/getParam";
import { updateSearchParams } from "@/utils/updateSearchParams";
import { format, subDays } from "date-fns";
import { useSearchParams } from "react-router";

const DATE_API_FORMAT = "yyyy-MM-dd";
const DEFAULT_RANGE_DAYS = 14;

function defaultDateRange(): { dateFrom: string; dateTo: string } {
  const to = new Date();
  const from = subDays(to, DEFAULT_RANGE_DAYS - 1);
  return {
    dateFrom: format(from, DATE_API_FORMAT),
    dateTo: format(to, DATE_API_FORMAT),
  };
}

export function useSkuPackFlipsParams() {
  const [params, setParams] = useSearchParams();
  const defaults = defaultDateRange();

  const konk = getParam(params, "konk", "");
  const dateFrom = getParam(params, "dateFrom", "") || defaults.dateFrom;
  const dateTo = getParam(params, "dateTo", "") || defaults.dateTo;
  const hasRun = getParam(params, "run", "") === "1";

  const setKonk = (value: string) =>
    updateSearchParams(params, { konk: value, run: "" }, setParams);

  const setDateRange = (from: string, to: string) =>
    updateSearchParams(
      params,
      { dateFrom: from, dateTo: to, run: "" },
      setParams,
    );

  const markRun = () => updateSearchParams(params, { run: "1" }, setParams);

  return {
    konk,
    dateFrom,
    dateTo,
    hasRun,
    setKonk,
    setDateRange,
    markRun,
  };
}
