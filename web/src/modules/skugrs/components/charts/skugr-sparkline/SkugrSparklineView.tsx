import { readChartCssColor } from "@/lib/chart-format";
import { useLayoutEffect, useState } from "react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

interface SkugrSparklineViewProps {
  values: readonly number[];
  colorToken: string;
  fallbackColor: string;
}

export function SkugrSparklineView({
  values,
  colorToken,
  fallbackColor,
}: SkugrSparklineViewProps) {
  const [color, setColor] = useState(() =>
    readChartCssColor(colorToken, fallbackColor),
  );

  useLayoutEffect(() => {
    setColor(readChartCssColor(colorToken, fallbackColor));
  }, [colorToken, fallbackColor]);

  if (values.length < 2) {
    return <div className="h-9" />;
  }

  const data = values.map((value, index) => ({ index, value }));

  return (
    <div className="h-9 w-full" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
        >
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.75}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
