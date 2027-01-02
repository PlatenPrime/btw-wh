import type { SkugrPageDto } from "@/modules/skugrs/api/types";
import { ClearSkugrSkusDialog } from "@/modules/skugrs/components/dialogs/clear-skugr-skus-dialog/ClearSkugrSkusDialog";
import { DeleteSkugrDialog } from "@/modules/skugrs/components/dialogs/delete-skugr-dialog/DeleteSkugrDialog";
import { DeleteSkugrWithSkusDialog } from "@/modules/skugrs/components/dialogs/delete-skugr-with-skus-dialog/DeleteSkugrWithSkusDialog";
import { FillSkugrSkusDialog } from "@/modules/skugrs/components/dialogs/fill-skugr-skus-dialog/FillSkugrSkusDialog";
import { RunSkugrSlicesTodayDialog } from "@/modules/skugrs/components/dialogs/run-skugr-slices-today-dialog";
import { SkugrSalesExcelDialog } from "@/modules/skugrs/components/dialogs/skugr-sales-excel-dialog";
import { SkugrShareExcelDialog } from "@/modules/skugrs/components/dialogs/skugr-share-excel-dialog";
import { SkugrSliceExcelDialog } from "@/modules/skugrs/components/dialogs/skugr-slice-excel-dialog";
import { UpdateSkugrDialog } from "@/modules/skugrs/components/dialogs/update-skugr-dialog/UpdateSkugrDialog";

interface SkugrDetailHeaderActionsViewProps {
  skugr: SkugrPageDto;
  sliceExcelDialogOpen: boolean;
  onSliceExcelDialogOpenChange: (open: boolean) => void;
  salesExcelDialogOpen: boolean;
  onSalesExcelDialogOpenChange: (open: boolean) => void;
  shareExcelDialogOpen: boolean;
  onShareExcelDialogOpenChange: (open: boolean) => void;
  editDialogOpen: boolean;
  onEditDialogOpenChange: (open: boolean) => void;
  fillDialogOpen: boolean;
  onFillDialogOpenChange: (open: boolean) => void;
  showFillDialog: boolean;
  runSlicesTodayDialogOpen: boolean;
  onRunSlicesTodayDialogOpenChange: (open: boolean) => void;
  deleteDialogOpen: boolean;
  onDeleteDialogOpenChange: (open: boolean) => void;
  clearSkusDialogOpen: boolean;
  onClearSkusDialogOpenChange: (open: boolean) => void;
  deleteWithSkusDialogOpen: boolean;
  onDeleteWithSkusDialogOpenChange: (open: boolean) => void;
  onDeleteSuccess: () => void;
}

export function SkugrDetailHeaderActionsView({
  skugr,
  sliceExcelDialogOpen,
  onSliceExcelDialogOpenChange,
  salesExcelDialogOpen,
  onSalesExcelDialogOpenChange,
  shareExcelDialogOpen,
  onShareExcelDialogOpenChange,
  editDialogOpen,
  onEditDialogOpenChange,
  fillDialogOpen,
  onFillDialogOpenChange,
  showFillDialog,
  runSlicesTodayDialogOpen,
  onRunSlicesTodayDialogOpenChange,
  deleteDialogOpen,
  onDeleteDialogOpenChange,
  clearSkusDialogOpen,
  onClearSkusDialogOpenChange,
  deleteWithSkusDialogOpen,
  onDeleteWithSkusDialogOpenChange,
  onDeleteSuccess,
}: SkugrDetailHeaderActionsViewProps) {
  return (
    <>
      <SkugrSliceExcelDialog
        skugrId={skugr._id}
        open={sliceExcelDialogOpen}
        onOpenChange={onSliceExcelDialogOpenChange}
      />
      <SkugrSalesExcelDialog
        skugrId={skugr._id}
        open={salesExcelDialogOpen}
        onOpenChange={onSalesExcelDialogOpenChange}
      />
      <SkugrShareExcelDialog
        skugrId={skugr._id}
        open={shareExcelDialogOpen}
        onOpenChange={onShareExcelDialogOpenChange}
      />
      <UpdateSkugrDialog
        skugr={skugr}
        open={editDialogOpen}
        onOpenChange={onEditDialogOpenChange}
      />
      {showFillDialog ? (
        <FillSkugrSkusDialog
          skugrId={skugr._id}
          konkName={skugr.konkName}
          open={fillDialogOpen}
          onOpenChange={onFillDialogOpenChange}
        />
      ) : null}
      <RunSkugrSlicesTodayDialog
        skugrId={skugr._id}
        skugrTitle={skugr.title}
        open={runSlicesTodayDialogOpen}
        onOpenChange={onRunSlicesTodayDialogOpenChange}
      />
      <DeleteSkugrDialog
        skugr={skugr}
        open={deleteDialogOpen}
        onOpenChange={onDeleteDialogOpenChange}
        onSuccess={onDeleteSuccess}
      />
      <ClearSkugrSkusDialog
        skugrId={skugr._id}
        skugrTitle={skugr.title}
        open={clearSkusDialogOpen}
        onOpenChange={onClearSkusDialogOpenChange}
      />
      <DeleteSkugrWithSkusDialog
        skugrId={skugr._id}
        skugrTitle={skugr.title}
        open={deleteWithSkusDialogOpen}
        onOpenChange={onDeleteWithSkusDialogOpenChange}
        onSuccess={onDeleteSuccess}
      />
    </>
  );
}
