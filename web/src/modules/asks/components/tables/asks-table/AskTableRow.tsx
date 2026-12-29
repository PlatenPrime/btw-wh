import type { AskDto } from "@/modules/asks/api/types/dto";
import { useSearchParams } from "react-router";
import { AskTableRowView } from "./AskTableRowView";

interface AskTableRowProps {
  ask: AskDto;
}

export function AskTableRow({ ask }: AskTableRowProps) {
  const [searchParams] = useSearchParams();

  return <AskTableRowView ask={ask} search={searchParams.toString()} />;
}
