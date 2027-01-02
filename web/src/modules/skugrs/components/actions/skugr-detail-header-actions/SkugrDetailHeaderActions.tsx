import type { HeaderAction } from "@/components/layout/header-actions";
import { useRegisterHeaderActions } from "@/components/layout/header-actions";
import { RoleType } from "@/constants/roles";
import { useAuth } from "@/modules/auth/api/hooks/useAuth";
import type { SkugrPageDto } from "@/modules/skugrs/api/types";
import { SkugrDetailHeaderActionsView } from "@/modules/skugrs/components/actions/skugr-detail-header-actions/SkugrDetailHeaderActionsView";
import {
  DatabaseZap,
  Eraser,
  FileDown,
  Pencil,
  Percent,
  RefreshCw,
  Trash,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router";

interface SkugrDetailHeaderActionsProps {
  skugr: SkugrPageDto;
}

export function SkugrDetailHeaderActions({
  skugr,
}: SkugrDetailHeaderActionsProps) {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const [sliceExcelDialogOpen, setSliceExcelDialogOpen] = useState(false);
  const [salesExcelDialogOpen, setSalesExcelDialogOpen] = useState(false);
  const [shareExcelDialogOpen, setShareExcelDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [fillDialogOpen, setFillDialogOpen] = useState(false);
  const [runSlicesTodayDialogOpen, setRunSlicesTodayDialogOpen] =
    useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clearSkusDialogOpen, setClearSkusDialogOpen] = useState(false);
  const [deleteWithSkusDialogOpen, setDeleteWithSkusDialogOpen] =
    useState(false);
  const canExportExcel = hasRole(RoleType.USER);
  const canAdmin = hasRole(RoleType.ADMIN);
  const canDelete = hasRole(RoleType.PRIME);
  const isAirKonk = skugr.konkName.toLowerCase() === "air";
  const showServerFill = canAdmin && !isAirKonk;

  const openEditDialog = useCallback(() => {
    setEditDialogOpen(true);
  }, []);

  const openFillDialog = useCallback(() => {
    setFillDialogOpen(true);
  }, []);

  const openRunSlicesTodayDialog = useCallback(() => {
    setRunSlicesTodayDialogOpen(true);
  }, []);

  const openDeleteDialog = useCallback(() => {
    setDeleteDialogOpen(true);
  }, []);

  const openClearSkusDialog = useCallback(() => {
    setClearSkusDialogOpen(true);
  }, []);

  const openDeleteWithSkusDialog = useCallback(() => {
    setDeleteWithSkusDialogOpen(true);
  }, []);

  const openSliceExcelDialog = useCallback(() => {
    setSliceExcelDialogOpen(true);
  }, []);

  const openSalesExcelDialog = useCallback(() => {
    setSalesExcelDialogOpen(true);
  }, []);

  const openShareExcelDialog = useCallback(() => {
    setShareExcelDialogOpen(true);
  }, []);

  const handleDeleteSuccess = useCallback(() => {
    navigate("/sku/skugrs");
  }, [navigate]);

  const headerActions = useMemo<HeaderAction[]>(() => {
    const actions: HeaderAction[] = [];
    if (canAdmin) {
      if (showServerFill) {
        actions.push({
          id: "fill-skugr-skus",
          label: "Заповнити товарами",
          icon: RefreshCw,
          iconColor: "emerald",
          variant: "default",
          onClick: openFillDialog,
        });
      }
      actions.push({
        id: "edit-skugr",
        label: "Редагувати",
        icon: Pencil,
        iconColor: "sky",
        variant: "default",
        onClick: openEditDialog,
      });

      actions.push({
        id: "run-skugr-slices-today",
        label: "Провести зрізи на сьогодні",
        icon: DatabaseZap,
        iconColor: "violet",
        variant: "default",
        onClick: openRunSlicesTodayDialog,
      });
      actions.push({
        id: "clear-skugr-skus",
        label: "Очистити від товарів",
        icon: Eraser,
        iconColor: "amber",
        variant: "destructive",
        onClick: openClearSkusDialog,
      });
    }
    if (canExportExcel) {
      actions.push(
        {
          id: "skugr-slice-excel",
          label: "Excel залишків",
          icon: FileDown,
          iconColor: "green",
          variant: "default",
          onClick: openSliceExcelDialog,
        },
        {
          id: "skugr-sales-excel",
          label: "Excel продажів",
          icon: TrendingUp,
          iconColor: "green",
          variant: "default",
          onClick: openSalesExcelDialog,
        },
        {
          id: "skugr-share-excel",
          label: "Excel часток",
          icon: Percent,
          iconColor: "green",
          variant: "default",
          onClick: openShareExcelDialog,
        },
      );
    }
    if (canDelete) {
      actions.push(
        {
          id: "delete-skugr",
          label: "Видалити товарну групу",
          icon: Trash,
          iconColor: "red",
          variant: "super-destructive",
          onClick: openDeleteDialog,
        },
        {
          id: "delete-skugr-with-skus",
          label: "Видалити з товарами",
          icon: Trash2,
          iconColor: "red",
          variant: "super-destructive",
          onClick: openDeleteWithSkusDialog,
        },
      );
    }
    return actions;
  }, [
    canExportExcel,
    canAdmin,
    canDelete,
    showServerFill,
    openSliceExcelDialog,
    openSalesExcelDialog,
    openShareExcelDialog,
    openEditDialog,
    openFillDialog,
    openRunSlicesTodayDialog,
    openClearSkusDialog,
    openDeleteDialog,
    openDeleteWithSkusDialog,
  ]);

  useRegisterHeaderActions(headerActions);

  return (
    <SkugrDetailHeaderActionsView
      skugr={skugr}
      sliceExcelDialogOpen={sliceExcelDialogOpen}
      onSliceExcelDialogOpenChange={setSliceExcelDialogOpen}
      salesExcelDialogOpen={salesExcelDialogOpen}
      onSalesExcelDialogOpenChange={setSalesExcelDialogOpen}
      shareExcelDialogOpen={shareExcelDialogOpen}
      onShareExcelDialogOpenChange={setShareExcelDialogOpen}
      editDialogOpen={editDialogOpen}
      onEditDialogOpenChange={setEditDialogOpen}
      fillDialogOpen={fillDialogOpen}
      onFillDialogOpenChange={setFillDialogOpen}
      showFillDialog={showServerFill}
      runSlicesTodayDialogOpen={runSlicesTodayDialogOpen}
      onRunSlicesTodayDialogOpenChange={setRunSlicesTodayDialogOpen}
      deleteDialogOpen={deleteDialogOpen}
      onDeleteDialogOpenChange={setDeleteDialogOpen}
      clearSkusDialogOpen={clearSkusDialogOpen}
      onClearSkusDialogOpenChange={setClearSkusDialogOpen}
      deleteWithSkusDialogOpen={deleteWithSkusDialogOpen}
      onDeleteWithSkusDialogOpenChange={setDeleteWithSkusDialogOpen}
      onDeleteSuccess={handleDeleteSuccess}
    />
  );
}
