import { SurfaceSection } from "@/components/shared/layout";
import {
  ListTableShell,
  listTableActionHead,
} from "@/components/shared/tables";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Def } from "@/modules/defs/api/types/dto";
import type { DeficitFilter } from "@/modules/defs/components/elements/defs-stats/DefsStatsView";
import { DefsGridEmpty } from "@/modules/defs/components/lists/defs-grid/DefsGridEmpty";
import { getDeficitStatus } from "@/modules/defs/utils/get-deficit-status";
import { DefTableRowView } from "./DefTableRowView";

interface DefsTableProps {
  defsData: Def;
  filter: DeficitFilter;
}

export function DefsTable({ defsData, filter }: DefsTableProps) {
  const filteredDeficits = Object.entries(defsData.result).filter(
    ([, defItem]) => {
      if (filter === "all") return true;
      return getDeficitStatus(defItem) === filter;
    },
  );

  if (filteredDeficits.length === 0) {
    return <DefsGridEmpty />;
  }

  return (
    <SurfaceSection className="p-2">
      <ListTableShell>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">Фото</TableHead>
              <TableHead>Артикул</TableHead>
              <TableHead>Назва</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead>Запаси</TableHead>
              <TableHead>Сайт</TableHead>
              <TableHead>Вітрина</TableHead>
              <TableHead>Ліміт</TableHead>
              <TableHead className={listTableActionHead}>Запит</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDeficits.map(([artikul, defItem]) => (
              <DefTableRowView
                key={artikul}
                artikul={artikul}
                defItem={defItem}
              />
            ))}
          </TableBody>
        </Table>
      </ListTableShell>
    </SurfaceSection>
  );
}
