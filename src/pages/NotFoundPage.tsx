import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center text-center">
      <p className="text-[56px] font-bold leading-none text-brand-500">404</p>
      <h1 className="mt-3 text-[20px] font-bold">Page not found</h1>
      <p className="mt-1 text-[14px] text-muted">
        The page you’re looking for doesn’t exist.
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
