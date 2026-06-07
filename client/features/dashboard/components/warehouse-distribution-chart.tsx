"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { CHART_COLORS, CHART_THEME } from "@/lib/chart-colors";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartContainer } from "@/components/shared/chart-container";
import type { WarehouseDistributionPoint } from "../types/dashboard.types";

interface WarehouseDistributionChartProps {
  data: WarehouseDistributionPoint[];
}

export function WarehouseDistributionChart({
  data,
}: WarehouseDistributionChartProps) {
  const chartData = data.filter((item) => item.quantity > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Warehouse Distribution</CardTitle>
        <CardDescription>Stock allocation across active warehouses</CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
            No inventory distributed across warehouses yet.
          </div>
        ) : (
          <ChartContainer>
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="quantity"
                  nameKey="warehouseName"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={2}
                  stroke="var(--background)"
                  strokeWidth={2}
                >
                  {chartData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: CHART_THEME.tooltipBg,
                    border: `1px solid ${CHART_THEME.tooltipBorder}`,
                    borderRadius: "8px",
                    color: CHART_THEME.tooltipText,
                  }}
                  formatter={(value, name) => [
                    Number(value ?? 0).toLocaleString(),
                    String(name),
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        )}
        {chartData.length > 0 && (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {chartData.map((item, index) => (
              <div key={item.warehouseId} className="flex items-center gap-2 text-sm">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                  }}
                />
                <span className="truncate text-muted-foreground">
                  {item.warehouseName}
                </span>
                <span className="ml-auto font-medium">{item.quantity}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
