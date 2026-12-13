import { getErrorMessage } from "@/api/errors";
import { dashboardApi } from "@/api/endpoints";
import {
  ActivityIcon,
  LockIcon,
  ShieldIcon,
  UserPlusIcon,
  UsersIcon,
} from "@/components/icons";
import AttentionList from "@/components/dashboard/AttentionList";
import RecentActivity from "@/components/dashboard/RecentActivity";
import RoleDistribution from "@/components/dashboard/RoleDistribution";
import SignInsChart from "@/components/dashboard/SignInsChart";
import StatCard from "@/components/dashboard/StatCard";
import Button from "@/components/ui/Button";
import ErrorState from "@/components/ui/ErrorState";
import LoadingBlock from "@/components/ui/LoadingBlock";
import PageHeader from "@/components/ui/PageHeader";
import { useAuth } from "@/contexts/auth-context";
import { useQuery } from "@/hooks/useQuery";

export default function DashboardPage() {
  const { can } = useAuth();
  const { data, error, reload } = useQuery("dashboard", () =>
    dashboardApi.get(),
  );

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Overview of users, roles and access activity."
        actions={
          can("users:invite") ? (
            <Button icon={<UserPlusIcon width={18} height={18} />}>
              Invite user
            </Button>
          ) : undefined
        }
      />

      {error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : !data ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total users"
              value={data.stats.totalUsers.value.toLocaleString("en-US")}
              delta={data.stats.totalUsers.deltaPct}
              deltaNote="vs last week"
              icon={UsersIcon}
            />
            <StatCard
              label="Active sessions"
              value={data.stats.activeSessions.value.toLocaleString("en-US")}
              delta={data.stats.activeSessions.deltaPct}
              deltaNote="signed-in devices"
              icon={ActivityIcon}
            />
            <StatCard
              label="Admins"
              value={data.stats.admins.value.toLocaleString("en-US")}
              delta={data.stats.admins.deltaPct}
              deltaNote="with console access"
              icon={ShieldIcon}
            />
            <StatCard
              label="Failed sign-ins (24h)"
              value={data.stats.failedSignIns24h.value.toLocaleString("en-US")}
              delta={data.stats.failedSignIns24h.deltaPct}
              deltaNote="vs previous 24h"
              invertTrend
              icon={LockIcon}
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <SignInsChart data={data.signIns} />
            </div>
            <RoleDistribution data={data.roleDistribution} />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <RecentActivity items={data.recentActivity} />
            </div>
            <AttentionList items={data.attention} />
          </div>
        </>
      )}
    </>
  );
}
