import DispatchForm from "@/components/dispatch/DispatchForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { getActiveFlocks } from "@/app/actions/flocks";

export default async function DispatchPage() {
  const activeFlocks = await getActiveFlocks();

  return (
    <>
      <PageHeader title="Dispatch" meta="Record each truck leaving the farm and hand the driver a delivery note" />
      <DispatchForm flocks={activeFlocks} />
    </>
  );
}
