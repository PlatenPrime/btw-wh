import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ZonesExcelUploaderSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="border-muted-foreground/25 rounded-lg border-2 border-dashed p-8 text-center">
            <Skeleton className="mx-auto mb-4 h-12 w-12" />
            <div className="flex flex-col gap-2">
              <Skeleton className="mx-auto h-6 w-64" />
              <Skeleton className="mx-auto h-4 w-48" />
              <Skeleton className="mx-auto h-10 w-32" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
