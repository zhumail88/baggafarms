import MetricsCards from "@/components/dashboard/MetricsCards";
import { PageHeader } from "@/components/layout/PageHeader";
import { getDashboardMetrics } from "@/app/actions/dashboard";
import { formatLongDate } from "@/lib/format";

export default async function DashboardPage() {
  const metrics = await getDashboardMetrics();

  return (
    <>
      <PageHeader title="Overview" meta={`Active flocks, ${formatLongDate(new Date())}`} />
      <MetricsCards metrics={metrics} />
    </>
  );
}
