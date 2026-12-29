import type { CardAction } from "@/components/shared/actions/card-actions";
import { RoleType } from "@/constants/roles";
import { useAuth } from "@/modules/auth/api/hooks/useAuth";
import type { ZoneDto } from "@/modules/zones/api/types";
import { Edit, Trash } from "lucide-react";
import { useMemo } from "react";
import { ZoneTableRowView } from "./ZoneTableRowView";

interface ZoneTableRowProps {
  zone: ZoneDto;
  onEdit?: (zone: ZoneDto) => void;
  onDelete?: (zone: ZoneDto) => void;
}

export function ZoneTableRow({ zone, onEdit, onDelete }: ZoneTableRowProps) {
  const { hasRole } = useAuth();
  const canManage = hasRole(RoleType.ADMIN);

  const actions = useMemo<CardAction[]>(() => {
    if (!canManage) return [];
    return [
      {
        id: "edit",
        label: "Редагувати",
        icon: Edit,
        onClick: () => onEdit?.(zone),
      },
      {
        id: "delete",
        label: "Видалити",
        icon: Trash,
        variant: "destructive",
        onClick: () => onDelete?.(zone),
      },
    ];
  }, [canManage, onDelete, onEdit, zone]);

  return <ZoneTableRowView zone={zone} actions={actions} />;
}
