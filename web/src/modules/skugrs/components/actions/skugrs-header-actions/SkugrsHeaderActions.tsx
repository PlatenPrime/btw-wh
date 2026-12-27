import type { HeaderAction } from "@/components/layout/header-actions";
import { useRegisterHeaderActions } from "@/components/layout/header-actions";
import { RoleType } from "@/constants/roles";
import { useAuth } from "@/modules/auth/api/hooks/useAuth";
import { useStartExcelJob } from "@/modules/excel-jobs";
import { PurgePromotedFromNewskuDialog } from "@/modules/skugrs/components/dialogs/purge-promoted-from-newsku-dialog";
import { Eraser, FileSpreadsheet, Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

interface SkugrsHeaderActionsProps {
  onCreateDialogOpenChange?: (open: boolean) => void;
}

export function SkugrsHeaderActions({
  onCreateDialogOpenChange,
}: SkugrsHeaderActionsProps) {
  const { hasRole } = useAuth();
  const canAdmin = hasRole(RoleType.ADMIN);
  const { startJob, isStarting } = useStartExcelJob();
  const [purgeDialogOpen, setPurgeDialogOpen] = useState(false);

  const openCreateDialog = useCallback(() => {
    onCreateDialogOpenChange?.(true);
  }, [onCreateDialogOpenChange]);

  const openPurgeDialog = useCallback(() => {
    setPurgeDialogOpen(true);
  }, []);

  const handleExport = useCallback(() => {
    if (isStarting) return;
    void startJob({ kind: "skugrs-export", title: "Експорт товарних груп" });
  }, [isStarting, startJob]);

  const headerActions = useMemo<HeaderAction[]>(() => {
    if (!canAdmin) return [];
    return [
      {
        id: "create-skugr",
        label: "Створити товарну групу",
        icon: Plus,
        iconColor: "emerald",
        variant: "default",
        onClick: openCreateDialog,
      },
      {
        id: "export-skugrs",
        label: "Експорт товарних груп",
        icon: FileSpreadsheet,
        iconColor: "emerald",
        variant: "default",
        onClick: handleExport,
      },
      {
        id: "purge-promoted-from-newsku",
        label: "Очистити Новинки від дублікатів",
        icon: Eraser,
        iconColor: "rose",
        variant: "destructive",
        onClick: openPurgeDialog,
      },
    ];
  }, [canAdmin, handleExport, openCreateDialog, openPurgeDialog]);

  useRegisterHeaderActions(headerActions);

  return (
    <PurgePromotedFromNewskuDialog
      open={purgeDialogOpen}
      onOpenChange={setPurgeDialogOpen}
    />
  );
}
