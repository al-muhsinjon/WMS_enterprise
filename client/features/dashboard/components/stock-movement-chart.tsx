"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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
import type { StockMovementPoint } from "../types/dashboard.types";

interface StockMovementChartProps {
  data: StockMovementPoint[];
}

export function StockMovementChart({ data }: StockMovementChartProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Stock Movement</CardTitle>
        <CardDescription>Inbound, outbound, and transfer activity</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
              />
              <Legend wrapperStyle={{ fontSize: 12, color: CHART_THEME.axis }} />
              <Bar
                dataKey="stockIn"
                name="Stock In"
                fill={CHART_COLORS[1]}
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="stockOut"
                name="Stock Out"
                fill={CHART_COLORS[3]}
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="transfers"
                name="Transfers"
                fill={CHART_COLORS[2]}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
