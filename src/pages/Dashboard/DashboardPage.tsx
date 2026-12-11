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
import PageHeader from "@/components/ui/PageHeader";
import {
  attention,
  recentActivity,
  roleDistribution,
  signIns,
} from "@/data/dashboard.mock";
import { useAuth } from "@/contexts/auth-context";

export default function DashboardPage() {
  const { can } = useAuth();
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value="1,284"
          delta={12.5}
          icon={UsersIcon}
        />
        <StatCard
          label="Active sessions"
          value="342"
          delta={4.1}
          icon={ActivityIcon}
        />
        <StatCard
          label="Admins"
          value="15"
          delta={0}
          deltaNote="no change"
          icon={ShieldIcon}
        />
        <StatCard
          label="Failed sign-ins (24h)"
          value="17"
          delta={-8.3}
          invertTrend
          deltaNote="vs yesterday"
          icon={LockIcon}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SignInsChart data={signIns} />
        </div>
        <RoleDistribution data={roleDistribution} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentActivity items={recentActivity} />
        </div>
        <AttentionList items={attention} />
      </div>
    </>
  );
}
