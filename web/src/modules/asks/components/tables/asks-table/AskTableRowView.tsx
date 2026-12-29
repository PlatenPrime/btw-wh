import { CalendarDate } from "@/components/shared/date/calendar-date/CalendarDate";
import {
  ListTableTruncate,
  listTableNumberCell,
} from "@/components/shared/tables";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TableCell, TableRow } from "@/components/ui/table";
import { ArtDialogImage } from "@/modules/arts/components/dialogs/art-dialog-image/ArtDialogImage";
import type { AskDto } from "@/modules/asks/api/types/dto";
import { AskStatusBage } from "@/modules/asks/components/elements/ask-status-bage/AskStatusBage";
import { Link } from "react-router";

const QUANT_FORMAT = new Intl.NumberFormat("uk-UA");

interface AskTableRowViewProps {
  ask: AskDto;
  search: string;
}

export function AskTableRowView({ ask, search }: AskTableRowViewProps) {
  const productName = ask.nameukr ? ask.nameukr.slice(10) : ask.artikul;
  const comment = ask.com?.trim() ? ask.com : "—";

  return (
    <TableRow>
      <TableCell className="w-12">
        <ArtDialogImage artikul={ask.artikul} imageClassName="size-10" />
      </TableCell>
      <TableCell>
        <Link
          to={{ pathname: ask._id, search }}
          title={ask.artikul}
          className="font-medium hover:underline"
        >
          {ask.artikul}
        </Link>
      </TableCell>
      <TableCell className="max-w-[320px] min-w-0">
        <ListTableTruncate title={productName} className="max-w-[320px]" />
      </TableCell>
      <TableCell>
        <AskStatusBage statusText={ask.status} />
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {ask.quant ? QUANT_FORMAT.format(ask.quant) : "—"}
      </TableCell>
      <TableCell className="max-w-[240px] min-w-0">
        <ListTableTruncate title={comment} className="max-w-[240px]" />
      </TableCell>
      <TableCell className="max-w-[180px] min-w-0">
        <div
          className="flex min-w-0 items-center gap-2"
          title={ask.askerData?.fullname}
        >
          <Avatar className="size-4 shrink-0">
            <AvatarImage
              src={ask.askerData?.photo}
              alt={ask.askerData?.fullname}
            />
            <AvatarFallback>
              {ask.askerData?.fullname?.charAt(0) ?? "?"}
            </AvatarFallback>
          </Avatar>
          <ListTableTruncate
            title={ask.askerData?.fullname || "—"}
            className="max-w-[140px]"
          />
        </div>
      </TableCell>
      <TableCell>
        <CalendarDate date={ask.createdAt} />
      </TableCell>
    </TableRow>
  );
}
