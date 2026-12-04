import { PageHeader } from "@/components/layout/page-header";
import { Metadata } from "next";

export const metadata: Metadata = { title: 'Pets' };

export default function ReservationsPage() {
  return (
    <PageHeader
    title="Pets"
    />
  );
}
