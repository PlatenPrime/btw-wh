import { CardActionsMenu } from "@/components/shared/actions/card-actions";
import type { CardAction } from "@/components/shared/actions/card-actions";
import {
  ListTableTruncate,
  listTableActionCell,
} from "@/components/shared/tables";
import { TableCell, TableRow } from "@/components/ui/table";
import type { ZoneDto } from "@/modules/zones/api/types";
import { ZoneLink } from "@/modules/zones/components/elements/zone-link";

interface ZoneTableRowViewProps {
  zone: ZoneDto;
  actions: CardAction[];
}

export function ZoneTableRowView({ zone, actions }: ZoneTableRowViewProps) {
  return (
    <TableRow>
      <TableCell className="max-w-[240px] min-w-0">
        <ZoneLink zone={zone} className="hover:underline">
          <ListTableTruncate
            title={zone.title}
            className="max-w-[240px] font-medium"
          />
        </ZoneLink>
      </TableCell>
      <TableCell className="tabular-nums">{zone.bar}</TableCell>
      <TableCell className="tabular-nums">{zone.sector}</TableCell>
      <TableCell className={listTableActionCell}>
        {actions.length > 0 ? (
          <div className="flex justify-center">
            <CardActionsMenu
              actions={actions}
              orientation="horizontal"
              size="sm"
              align="end"
            />
          </div>
        ) : null}
      </TableCell>
    </TableRow>
  );
}
