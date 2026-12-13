// ErrorState.tsx
import { AlertIcon } from "@/components/icons";
import Button from "./Button";

type Props = { message: string; onRetry?: () => void };

export default function ErrorState({ message, onRetry }: Props) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertIcon width={24} height={24} />
      </span>
      <h3 className="mt-4 text-[15px] font-semibold">Couldn’t load this</h3>
      <p className="mt-1 max-w-sm text-[14px] text-muted">{message}</p>
      {onRetry && (
        <div className="mt-4">
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
