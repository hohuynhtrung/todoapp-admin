import { Link } from "react-router-dom";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import { PERMISSION_GROUPS } from "@/config/permissions";
import { useRoles } from "@/contexts/roles-context";
import { plural } from "@/utils/format";

export default function PermissionsPage() {
  const { roles } = useRoles();

  return (
    <>
      <PageHeader
        title="Permissions"
        description="Everything that can be granted, and which roles have it."
        actions={
          <Link
            to="/roles"
            className="inline-flex h-9 items-center rounded-lg border border-line bg-white px-3.5 text-[14px] font-medium hover:bg-slate-50"
          >
            Edit in Roles
          </Link>
        }
      />

      <div className="space-y-4">
        {PERMISSION_GROUPS.map((group) => (
          <Card
            key={group.id}
            title={group.label}
            description={plural(group.permissions.length, "permission")}
          >
            <ul className="-my-3 divide-y divide-line">
              {group.permissions.map((permission) => {
                const holders = roles.filter((r) =>
                  r.permissions.includes(permission.key),
                );
                return (
                  <li
                    key={permission.key}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium">
                        {permission.label}
                      </p>
                      <p className="text-[13px] text-muted">
                        {permission.description}
                      </p>
                      <code className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[12px] text-slate-600">
                        {permission.key}
                      </code>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 sm:max-w-[45%] sm:justify-end">
                      {holders.length > 0 ? (
                        holders.map((r) => (
                          <Badge key={r.id} tone={r.color}>
                            {r.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-[13px] text-muted">No roles</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}
