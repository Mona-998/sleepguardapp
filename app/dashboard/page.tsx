import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DashboardHeader from "../components/DashboardHeader";
import DashboardEmptyState from "../components/DashboardEmptyState";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/signin");

  const device = await prisma.device.findFirst({
    where: { userId: (session.user as any).id },
  });
  if (!device) redirect("/pair");

  return (
    <div className="min-h-screen bg-white">
      <DashboardHeader />
      <DashboardEmptyState serial={device.serial} pairedAt={device.pairedAt || new Date()} />
    </div>
  );
}
