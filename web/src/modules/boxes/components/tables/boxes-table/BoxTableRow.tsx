import { RoleType } from "@/constants/roles";
import { useOneArtQuery } from "@/modules/arts/api/hooks/queries/useOneArtQuery";
import { useAuth } from "@/modules/auth/api/hooks/useAuth";
import type { BoxDto } from "@/modules/boxes/api/types";
import { DeleteBoxDialog } from "@/modules/boxes/components/dialogs/delete-box-dialog";
import { UpdateBoxDialog } from "@/modules/boxes/components/dialogs/update-box-dialog";
import { Edit, Trash } from "lucide-react";
import { useState } from "react";
import { BoxTableRowView } from "./BoxTableRowView";

interface BoxTableRowProps {
  box: BoxDto;
}

export function BoxTableRow({ box }: BoxTableRowProps) {
  const { hasRole } = useAuth();
  const artQuery = useOneArtQuery(box.artikul);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const canEdit = hasRole(RoleType.EDITOR);
  const canDelete = hasRole(RoleType.ADMIN);
  const artName = artQuery.data?.data?.nameukr;

  const actions = [
    ...(canEdit
      ? [
          {
            id: "edit",
            label: "Редагувати коробку",
            icon: Edit,
            onClick: () => setIsUpdateOpen(true),
          },
        ]
      : []),
    ...(canDelete
      ? [
          {
            id: "delete",
            label: "Видалити коробку",
            icon: Trash,
            variant: "destructive" as const,
            onClick: () => setIsDeleteOpen(true),
          },
        ]
      : []),
  ];

  return (
    <BoxTableRowView
      box={box}
      artName={artName}
      actions={actions}
      dialogs={
        <>
          {canEdit ? (
            <UpdateBoxDialog
              box={box}
              open={isUpdateOpen}
              onOpenChange={setIsUpdateOpen}
            />
          ) : null}
          {canDelete ? (
            <DeleteBoxDialog
              box={box}
              open={isDeleteOpen}
              onOpenChange={setIsDeleteOpen}
            />
          ) : null}
        </>
      }
    />
  );
}
