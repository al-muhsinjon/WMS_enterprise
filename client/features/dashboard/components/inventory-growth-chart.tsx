"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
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
import type { InventoryGrowthPoint } from "../types/dashboard.types";

interface InventoryGrowthChartProps {
  data: InventoryGrowthPoint[];
}

export function InventoryGrowthChart({ data }: InventoryGrowthChartProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Inventory Growth</CardTitle>
        <CardDescription>Total stock levels over the last 7 days</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="inventoryGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS[0]} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_THEME.grid} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: CHART_THEME.axis, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: CHART_THEME.axis, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: CHART_THEME.tooltipBg,
                  border: `1px solid ${CHART_THEME.tooltipBorder}`,
                  borderRadius: "8px",
                  color: CHART_THEME.tooltipText,
                }}
                formatter={(value) => [
                  Number(value ?? 0).toLocaleString(),
                  "Total Stock",
                ]}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke={CHART_COLORS[0]}
                strokeWidth={2}
                fill="url(#inventoryGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
