// LoadingBlock.tsx
import Spinner from "./Spinner";

export default function LoadingBlock() {
  return (
    <div className="flex justify-center py-16">
      <Spinner />
    </div>
  );
}
