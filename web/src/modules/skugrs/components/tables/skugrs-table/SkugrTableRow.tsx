import { RoleType } from "@/constants/roles";
import type { CardAction } from "@/components/shared/actions/card-actions";
import { useAuth } from "@/modules/auth/api/hooks/useAuth";
import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkugrDto } from "@/modules/skugrs/api/types";
import { Edit } from "lucide-react";
import { useMemo } from "react";
import { SkugrTableRowView } from "./SkugrTableRowView";

interface SkugrTableRowProps {
  skugr: SkugrDto;
  konk: KonkDto | undefined;
  prod: ProdDto | undefined;
  onEdit?: (skugr: SkugrDto) => void;
}

export function SkugrTableRow({
  skugr,
  konk,
  prod,
  onEdit,
}: SkugrTableRowProps) {
  const { hasRole } = useAuth();
  const canEdit = hasRole(RoleType.ADMIN);

  const actions = useMemo<CardAction[]>(
    () => [
      ...(canEdit
        ? [
            {
              id: "edit",
              label: "Редагувати",
              icon: Edit,
              onClick: () => onEdit?.(skugr),
            },
          ]
        : []),
    ],
    [canEdit, onEdit, skugr],
  );

  return (
    <SkugrTableRowView
      skugr={skugr}
      konk={konk}
      prod={prod}
      actions={actions}
    />
  );
}
