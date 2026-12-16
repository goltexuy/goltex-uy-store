'use client';

import * as React from 'react';
import * as RechartsPrimitive from 'recharts';
import { cn } from '@/lib/utils';

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
    color?: string;
  };
};

type ChartContextProps = {
  config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);
  if (!context) {
    throw new Error('useChart must be used within a <ChartContainer />');
  }
  return context;
}

export function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<'div'> & {
  config: ChartConfig;
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>['children'];
}) {
  const uniqueId = React.useId();
  const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`;

  const cssVars = React.useMemo(() => {
    const vars: Record<string, string> = {};
    for (const [key, item] of Object.entries(config)) {
      if (item.color) {
        vars[`--color-${key}`] = item.color;
      }
    }
    return vars as React.CSSProperties;
  }, [config]);

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        style={cssVars}
        className={cn(
          'flex w-full justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-[#52606D] [&_.recharts-cartesian-grid_line]:stroke-[#E2E8F0] [&_.recharts-tooltip-cursor]:fill-[#F1F5F9]/70 [&_.recharts-surface]:outline-none',
          className
        )}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

export const ChartTooltip = RechartsPrimitive.Tooltip;

interface TooltipPayloadItem {
  name?: string;
  dataKey?: string | number;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
}

export function ChartTooltipContent({
  active,
  payload,
  label,
  className,
  valueFormatter,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  className?: string;
  valueFormatter?: (value: number, name: string) => string;
}) {
  const { config } = useChart();

  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div
      className={cn(
        'min-w-[160px] rounded-[8px] border border-[#E2E8F0] bg-white/95 backdrop-blur-sm px-3 py-2 text-xs shadow-lg',
        className
      )}
    >
      {label !== undefined && label !== '' && (
        <div className="mb-1.5 font-bold text-[#0B0D10] border-b border-[#F1F5F9] pb-1">
          {label}
        </div>
      )}
      <div className="grid gap-1">
        {payload.map((item, idx) => {
          const key = String(item.dataKey || item.name || idx);
          const itemConfig = config[key];
          const displayLabel = itemConfig?.label || item.name || key;
          const rawVal = Number(item.value ?? 0);
          const formatted = valueFormatter
            ? valueFormatter(rawVal, key)
            : Number.isFinite(rawVal)
              ? rawVal.toLocaleString('es-UY')
              : String(item.value ?? '');
          const dotColor = item.color || itemConfig?.color || '#0284C7';

          return (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-[#52606D]">
                <span
                  className="inline-block w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: dotColor }}
                />
                {displayLabel}
              </span>
              <span className="font-bold text-[#0B0D10] tabular-nums">{formatted}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
