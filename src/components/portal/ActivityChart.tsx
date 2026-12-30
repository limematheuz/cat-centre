import { lazy, Suspense, type ComponentProps } from "react";
const Chart = lazy(() => import("./PortalCharts"));
export function ActivityChart(props: ComponentProps<typeof Chart>) {
  return (
    <Suspense fallback={<div className="h-52 rounded-2xl bg-brand-sky" aria-busy="true" />}>
      <Chart {...props} />
    </Suspense>
  );
}
