import { ListTableTruncate } from "@/components/shared/tables";
import { TableCell, TableRow } from "@/components/ui/table";
import { ArtDialogImage } from "@/modules/arts/components/dialogs/art-dialog-image/ArtDialogImage";
import type { ArtDto } from "@/modules/arts/api/types/dto";
import { Link } from "react-router";

interface ArtTableRowViewProps {
  art: ArtDto;
}

export function ArtTableRowView({ art }: ArtTableRowViewProps) {
  const name = art.nameukr ? art.nameukr.slice(10) : "—";
  const prodTitle = art.prod?.title || art.prodName || "—";

  return (
    <TableRow>
      <TableCell className="w-12">
        <ArtDialogImage artikul={art.artikul} imageClassName="size-10" />
      </TableCell>
      <TableCell>
        <Link
          to={`/arts/${art.artikul}`}
          title={art.artikul}
          className="font-medium hover:underline"
        >
          {art.artikul}
        </Link>
      </TableCell>
      <TableCell className="max-w-[320px] min-w-0">
        <ListTableTruncate title={name} className="max-w-[320px]" />
      </TableCell>
      <TableCell className="max-w-[140px] min-w-0">
        <ListTableTruncate title={art.zone || "—"} className="max-w-[140px]" />
      </TableCell>
      <TableCell className="max-w-[180px] min-w-0">
        <ListTableTruncate title={prodTitle} className="max-w-[180px]" />
      </TableCell>
    </TableRow>
  );
}
