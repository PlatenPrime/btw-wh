import type { HeaderAction } from "@/components/layout/header-actions";
import { useRegisterHeaderActions } from "@/components/layout/header-actions";
import { RoleType } from "@/constants/roles";
import { useAuth } from "@/modules/auth/api/hooks/useAuth";
import { BoxesHeaderActionsView } from "@/modules/boxes/components/actions/boxes-header-actions/BoxesHeaderActionsView";
import { Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

export function BoxesHeaderActions() {
  const { hasRole } = useAuth();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const canCreate = hasRole(RoleType.EDITOR);

  const openCreateDialog = useCallback(() => {
    setCreateDialogOpen(true);
  }, []);

  const headerActions = useMemo<HeaderAction[]>(
    () =>
      canCreate
        ? [
            {
              id: "create-box",
              label: "Створити коробку",
              icon: Plus,
              iconColor: "emerald",
              variant: "default",
              onClick: openCreateDialog,
            },
          ]
        : [],
    [canCreate, openCreateDialog],
  );

  useRegisterHeaderActions(headerActions);

  return (
    <BoxesHeaderActionsView
      createDialogOpen={createDialogOpen}
      onCreateDialogOpenChange={setCreateDialogOpen}
    />
  );
}
