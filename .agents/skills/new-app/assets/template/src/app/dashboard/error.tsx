"use client";

import ErrorUi from "@/components/layouts/error-ui";

export default function DashboardError({ error }: { error: Error }) {
  return <ErrorUi error={error} />;
}
