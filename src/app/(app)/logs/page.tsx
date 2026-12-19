import DailyLogForm from "@/components/logs/DailyLogForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { getActiveFlocks } from "@/app/actions/flocks";
import { formatLongDate } from "@/lib/format";

export default async function LogsPage() {
  const activeFlocks = await getActiveFlocks();

  return (
    <>
      <PageHeader title="Daily log" meta={`One entry per flock for ${formatLongDate(new Date())}`} />
      <DailyLogForm flocks={activeFlocks} />
    </>
  );
}
