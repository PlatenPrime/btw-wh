import { ListRowCard } from "@/components/shared/cards";
import { UserAvatarName } from "@/components/shared/entities/user/UserAvatarName";
import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";
import { typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import type { EventDto } from "@/modules/events/api/types";
import { getEventTypeStyle } from "@/modules/events/components/cards/event-row/eventTypeStyles";
import {
  getEventDepartmentLabel,
  getEventTypeLabel,
} from "@/modules/events/constants";
import { formatDate } from "@/utils/formatDate";

interface EventRowViewProps {
  event: EventDto;
}

export function EventRowView({ event }: EventRowViewProps) {
  const typeStyle = getEventTypeStyle(event.type);

  return (
    <ListRowCard className={cn(typeStyle.card)}>
      <CardContent className="grid gap-2 p-0">
        <div className="flex flex-wrap items-center gap-2">
          <UserAvatarName
            photoUrl={event.userData.photo}
            fullname={event.userData.fullname}
            size="sm"
          />
          <Badge variant="default" className={cn(typeStyle.badge)}>
            {getEventDepartmentLabel(event.department)}
          </Badge>
          <Badge variant="outline">{getEventTypeLabel(event.type)}</Badge>
        </div>

        <p className={typography.gridSubtitle}>{event.description}</p>
        <span className={typography.caption}>
          {formatDate(event.createdAt)}
        </span>
      </CardContent>
    </ListRowCard>
  );
}
