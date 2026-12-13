import { useState, type FormEvent } from "react";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";
import { PERMISSION_GROUPS } from "@/config/permissions";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { formatDate } from "@/utils/format";
import { getErrorMessage } from "@/api/errors";
import { meApi } from "@/api/endpoints";

export default function ProfileTab() {
  const { user, roleName, permissions, updateUser } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.name ?? "");
  const [error, setError] = useState("");

  if (!user) return null;

  const dirty = name.trim() !== user.name;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    try {
      const { user: next } = await meApi.updateProfile(trimmed);
      updateUser(next);
      setError("");
      toast("Profile updated.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Chỉ liệt kê các nhóm quyền mà người này có ít nhất một quyền
  const granted = PERMISSION_GROUPS.map((group) => ({
    group,
    items: group.permissions.filter((p) => permissions.has(p.key)),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      <Card title="Profile" description="How you appear in the admin console.">
        <div className="flex items-center gap-4">
          <Avatar name={user.name} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-[16px] font-semibold">{user.name}</p>
            <p className="text-[13px] text-muted">
              Member since {formatDate(user.createdAt)}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <TextField
            label="Display name"
            value={name}
            maxLength={60}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            error={error}
          />
          <TextField
            label="Email"
            value={user.email}
            disabled
            readOnly
            hint="Your email is used to sign in and can’t be changed here."
          />
          <div>
            <p className="mb-1.5 text-[13px] font-medium">Role</p>
            <Badge tone="brand">{roleName}</Badge>
            <p className="mt-1.5 text-[12px] text-muted">
              Roles are assigned by a super admin.
            </p>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={!dirty}>
              Save changes
            </Button>
          </div>
        </form>
      </Card>

      <Card
        title="Your permissions"
        description={`${permissions.size} permissions granted by your role.`}
      >
        <ul className="space-y-4">
          {granted.map(({ group, items }) => (
            <li key={group.id}>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
                {group.label} · {items.length} of {group.permissions.length}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {items.map((p) => (
                  <Badge key={p.key} tone="neutral">
                    {p.label}
                  </Badge>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
