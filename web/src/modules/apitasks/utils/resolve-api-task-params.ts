import type { ApiTaskDto, ApiTaskParams } from "@/modules/apitasks/api/types";

export function resolveApiTaskParams(
  task: Pick<ApiTaskDto, "params">,
  fallback?: ApiTaskParams,
): ApiTaskParams {
  if (
    task.params &&
    typeof task.params === "object" &&
    !Array.isArray(task.params)
  ) {
    return task.params;
  }
  if (fallback && typeof fallback === "object" && !Array.isArray(fallback)) {
    return fallback;
  }
  return {};
}
