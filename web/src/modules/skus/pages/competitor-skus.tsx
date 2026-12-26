import { SidebarInsetLayout } from "@/components/layout/sidebar-inset-layout/SidebarInsetLayout";
import { CompetitorSkusHeaderActions } from "@/modules/skus/components/actions/competitor-skus-header-actions/CompetitorSkusHeaderActions";
import { CompetitorSkusContainer } from "@/modules/skus/components/containers/competitor-skus-container/CompetitorSkusContainer";
import { CompetitorSkusContainerSkeleton } from "@/modules/skus/components/containers/competitor-skus-container/CompetitorSkusContainerSkeleton";
import { CompetitorSkusControls } from "@/modules/skus/components/controls/competitor-skus-controls/CompetitorSkusControls";
import { DeleteInvalidSkusDialog } from "@/modules/skus/components/dialogs/delete-invalid-skus-dialog/DeleteInvalidSkusDialog";
import { DeleteOrphanSkusDialog } from "@/modules/skus/components/dialogs/delete-orphan-skus-dialog/DeleteOrphanSkusDialog";
import { RunSkuInvalidCheckDialog } from "@/modules/skus/components/dialogs/run-sku-invalid-check-dialog";
import { SkuSelectionSalesExcelDialog } from "@/modules/skus/components/dialogs/sku-selection-sales-excel-dialog";
import { SkuSelectionStockExcelDialog } from "@/modules/skus/components/dialogs/sku-selection-stock-excel-dialog";
import { SkusInvalidExcelDialog } from "@/modules/skus/components/dialogs/skus-invalid-excel-dialog/SkusInvalidExcelDialog";
import { SkusNewSinceExcelDialog } from "@/modules/skus/components/dialogs/skus-new-since-excel-dialog/SkusNewSinceExcelDialog";
import { CompetitorSkusFetcher } from "@/modules/skus/components/fetchers/competitor-skus-fetcher/CompetitorSkusFetcher";
import { useCompetitorSkusParams } from "@/modules/skus/hooks/useCompetitorSkusParams";
import { useKonksQuery } from "@/modules/konks/api/hooks/queries/useKonksQuery";
import { useProdsQuery } from "@/modules/prods/api/hooks/queries/useProdsQuery";
import { useCallback, useState } from "react";

export function CompetitorSkus() {
  const {
    page,
    limit,
    konkName,
    prodName,
    search,
    scope,
    createdFrom,
    setPage,
    setLimit,
    setSearch,
    setKonkName,
    setProdName,
    setScope,
    setCreatedFrom,
    listQuery,
  } = useCompetitorSkusParams();

  const konksQuery = useKonksQuery();
  const prodsQuery = useProdsQuery();
  const konks = konksQuery.data?.data;
  const prods = prodsQuery.data?.data;

  const [newSinceOpen, setNewSinceOpen] = useState(false);
  const [invalidExcelOpen, setInvalidExcelOpen] = useState(false);
  const [selectionStockOpen, setSelectionStockOpen] = useState(false);
  const [selectionSalesOpen, setSelectionSalesOpen] = useState(false);
  const [deleteInvalidOpen, setDeleteInvalidOpen] = useState(false);
  const [deleteOrphansOpen, setDeleteOrphansOpen] = useState(false);
  const [invalidCheckOpen, setInvalidCheckOpen] = useState(false);

  const openDeleteDialog = useCallback(() => {
    setDeleteInvalidOpen(true);
  }, []);

  const openDeleteOrphansDialog = useCallback(() => {
    setDeleteOrphansOpen(true);
  }, []);

  const openInvalidCheckDialog = useCallback(() => {
    setInvalidCheckOpen(true);
  }, []);

  return (
    <SidebarInsetLayout headerText="Товари конкурентів">
      <CompetitorSkusHeaderActions
        onOpenNewSinceExcel={() => setNewSinceOpen(true)}
        onOpenInvalidExcel={() => setInvalidExcelOpen(true)}
        onOpenSelectionStockExcel={() => setSelectionStockOpen(true)}
        onOpenSelectionSalesExcel={() => setSelectionSalesOpen(true)}
        onOpenDeleteInvalid={openDeleteDialog}
        onOpenDeleteOrphans={openDeleteOrphansDialog}
        onOpenInvalidCheck={openInvalidCheckDialog}
      />
      <div className="grid gap-2 p-2">
        <CompetitorSkusControls
          limit={limit}
          setLimit={setLimit}
          konkName={konkName}
          setKonkName={setKonkName}
          prodName={prodName}
          setProdName={setProdName}
          search={search}
          setSearch={setSearch}
          scope={scope}
          setScope={setScope}
          createdFrom={createdFrom}
          setCreatedFrom={setCreatedFrom}
        />

        <CompetitorSkusFetcher
          params={{
            page,
            limit,
            konkName: konkName || undefined,
            prodName: prodName || undefined,
            search,
            isInvalid: listQuery.isInvalid,
            createdFrom: listQuery.createdFromForApi,
            notInAnySkugr: listQuery.notInAnySkugrForApi,
          }}
          ContainerComponent={({ data }) => (
            <CompetitorSkusContainer
              data={data}
              konks={konks ?? []}
              prods={prods ?? []}
              onPageChange={setPage}
            />
          )}
          SkeletonComponent={CompetitorSkusContainerSkeleton}
        />
      </div>

      <SkuSelectionStockExcelDialog
        open={selectionStockOpen}
        onOpenChange={setSelectionStockOpen}
      />
      <SkuSelectionSalesExcelDialog
        open={selectionSalesOpen}
        onOpenChange={setSelectionSalesOpen}
      />
      <SkusNewSinceExcelDialog
        konks={konks ?? []}
        filterKonkName={konkName}
        open={newSinceOpen}
        onOpenChange={setNewSinceOpen}
      />
      <SkusInvalidExcelDialog
        konks={konks ?? []}
        filterKonkName={konkName}
        open={invalidExcelOpen}
        onOpenChange={setInvalidExcelOpen}
      />
      <RunSkuInvalidCheckDialog
        konks={konks ?? []}
        filterKonkName={konkName}
        open={invalidCheckOpen}
        onOpenChange={setInvalidCheckOpen}
      />
      <DeleteInvalidSkusDialog
        konks={konks ?? []}
        filterKonkName={konkName}
        open={deleteInvalidOpen}
        onOpenChange={setDeleteInvalidOpen}
      />
      <DeleteOrphanSkusDialog
        konks={konks ?? []}
        prods={prods ?? []}
        open={deleteOrphansOpen}
        onOpenChange={setDeleteOrphansOpen}
        filters={{
          konkName: konkName || undefined,
          prodName: prodName || undefined,
          search: search || undefined,
          isInvalid: listQuery.isInvalid,
          createdFrom: listQuery.createdFromForApi,
        }}
      />
    </SidebarInsetLayout>
  );
}
