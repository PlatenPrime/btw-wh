import type { UploadingArt } from "@/modules/arts/api/types/arts";

interface PreviewTableProps {
  preview: UploadingArt[];
}

export function PreviewTable({ preview }: PreviewTableProps) {
  return (
    <div>
      {preview.length > 0 && (
        <div className="grid gap-2">
          <h3 className="text-lg font-medium text-zinc-800 dark:text-zinc-100">
            Попередній перегляд даних:
          </h3>
          <div className="max-h-48 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-zinc-100 dark:bg-zinc-800">
                <tr className="">
                  <th className="px-3 py-2 text-center" title="artikul">
                    Артикул
                  </th>
                  <th className="px-3 py-2 text-center" title="zone">
                    Зона
                  </th>
                  <th className="px-3 py-2" title="prodName">
                    Ключ виробника
                  </th>
                  <th className="px-3 py-2" title="namerus">
                    Назва рос.
                  </th>
                  <th className="px-3 py-2" title="nameukr">
                    Назва укр.
                  </th>
                  <th className="px-3 py-2" title="limit">
                    Ліміт
                  </th>
                  <th className="px-3 py-2" title="marker">
                    Маркер
                  </th>
                  <th className="px-3 py-2" title="abc">
                    ABC
                  </th>
                  <th className="px-3 py-2" title="bar">
                    Штрихкод
                  </th>
                  <th className="px-3 py-2" title="boxbar">
                    Штрихкод коробки
                  </th>
                </tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i} className="even:bg-zinc-50 dark:even:bg-zinc-800">
                    <td className="px-3 py-1 text-center">{row.artikul}</td>
                    <td className="px-3 py-1 text-center">{row.zone}</td>
                    <td className="px-3 py-1">{row.prodName ?? ""}</td>
                    <td className="px-3 py-1">{row.namerus}</td>
                    <td className="px-3 py-1">{row.nameukr}</td>
                    <td className="px-3 py-1">{row.limit}</td>
                    <td className="px-3 py-1">{row.marker}</td>
                    <td className="px-3 py-1">{row.abc}</td>
                    <td className="px-3 py-1">{row.bar ?? ""}</td>
                    <td className="px-3 py-1">{row.boxbar ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
