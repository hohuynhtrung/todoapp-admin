import { LockIcon, TrashIcon, UnlockIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import { useAuth } from "@/contexts/auth-context";

type Props = {
  count: number;
  onLock: () => void;
  onUnlock: () => void;
  onDelete: () => void;
  onClear: () => void;
};

export default function BulkActionBar({
  count,
  onLock,
  onUnlock,
  onDelete,
  onClear,
}: Props) {
  const { can } = useAuth();

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line bg-brand-50 px-4 py-2.5">
      <p className="text-[14px] font-semibold text-brand-700">
        {count} selected
      </p>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        {can("users:lock") && (
          <>
            <Button
              variant="secondary"
              icon={<LockIcon width={16} height={16} />}
              onClick={onLock}
            >
              Lock
            </Button>
            <Button
              variant="secondary"
              icon={<UnlockIcon width={16} height={16} />}
              onClick={onUnlock}
            >
              Unlock
            </Button>
          </>
        )}
        {can("users:delete") && (
          <Button
            variant="danger"
            icon={<TrashIcon width={16} height={16} />}
            onClick={onDelete}
          >
            Delete
          </Button>
        )}
        <button
          type="button"
          onClick={onClear}
          className="px-2 text-[13px] font-medium text-slate-600 hover:underline"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
