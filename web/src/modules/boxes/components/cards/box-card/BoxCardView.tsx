import type { CardAction } from "@/components/shared/actions/card-actions";
import { CardActionsMenu } from "@/components/shared/actions/card-actions";
import { ListRowCard } from "@/components/shared/cards";
import { CardContent, CardTitle } from "@/components/ui/card";
import { typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { ArtDialogImage } from "@/modules/arts/components/dialogs/art-dialog-image/ArtDialogImage";
import type { BoxDto } from "@/modules/boxes/api/types";
import { formatBoxCount } from "@/modules/boxes/utils/format-box-count";
import { Link } from "react-router";

interface BoxCardViewProps {
  box: BoxDto;
  artName?: string;
  actions: CardAction[];
}

export function BoxCardView({ box, artName, actions }: BoxCardViewProps) {
  return (
    <ListRowCard>
      <CardContent className="flex items-center gap-2 p-0">
        <ArtDialogImage
          artikul={box.artikul}
          imageClassName="size-12 shrink-0 rounded-lg border border-border"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <CardTitle size="sm" className="p-0">
            <Link
              to={`/wh/boxes/${box._id}`}
              className={cn(
                "block hover:underline",
                typography.listTitleCompact,
              )}
            >
              {box.artikul}
            </Link>
          </CardTitle>
          {artName ? (
            <span className={typography.listSubtitle}>{artName}</span>
          ) : null}
          <span className={typography.listSubtitle}>
            Штрихкодів: {formatBoxCount(box.barcodes.length)} · Фасовок:{" "}
            {formatBoxCount(box.quants.length)}
          </span>
        </div>
        {actions.length > 0 ? (
          <CardActionsMenu
            actions={actions}
            orientation="vertical"
            size="sm"
            align="end"
          />
        ) : null}
      </CardContent>
    </ListRowCard>
  );
}
