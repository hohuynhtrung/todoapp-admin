import { Link } from "react-router-dom";
import { PERMISSIONS_BY_KEY } from "@/config/permissions";

export default function ForbiddenPage({ permission }: { permission?: string }) {
  const label = permission ? PERMISSIONS_BY_KEY[permission]?.label : undefined;

  return (
    <div className="flex min-h-96 flex-col items-center justify-center text-center">
      <p className="text-[56px] font-bold leading-none text-brand-500">403</p>
      <h1 className="mt-3 text-[20px] font-bold">
        You don’t have access to this page
      </h1>
      <p className="mt-1 max-w-md text-[14px] text-muted">
        {label ? (
          <>
            This page needs the <strong className="text-ink">{label}</strong>{" "}
            permission
            {permission && (
              <>
                {" "}
                (
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[12px]">
                  {permission}
                </code>
                )
              </>
            )}
            .{" "}
          </>
        ) : null}
        Ask a super admin to grant it to your role.
      </p>
      <Link
        to="/dashboard"
        className="mt-5 inline-flex h-9 items-center rounded-lg bg-brand-500 px-3.5 text-[14px] font-medium text-white hover:bg-brand-600"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
