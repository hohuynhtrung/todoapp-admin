import Card from "@/components/ui/Card";
import type { SignInPoint } from "@/data/dashboard.mock";

const TICKS = [1, 0.75, 0.5, 0.25, 0];

function Legend() {
  return (
    <div className="flex items-center gap-4 text-[12px] text-muted">
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> Successful
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Failed
      </span>
    </div>
  );
}

export default function SignInsChart({ data }: { data: SignInPoint[] }) {
  const max = Math.max(...data.map((d) => d.success + d.failed));
  const niceMax = Math.ceil(max / 50) * 50; // làm tròn lên bội của 50 cho trục đẹp
  const total = data.reduce((sum, d) => sum + d.success + d.failed, 0);

  return (
    <Card
      title="Sign-ins"
      description="Last 7 days"
      action={<Legend />}
      className="h-full"
    >
      <div
        role="img"
        aria-label={`Sign-ins over the last 7 days, ${total} in total`}
        className="relative mt-2 h-56"
      >
        {/* Đường kẻ ngang và số trên trục */}
        {TICKS.map((t) => (
          <div
            key={t}
            className="absolute inset-x-0 flex items-center gap-3"
            style={{ top: `${(1 - t) * 100}%`, transform: "translateY(-50%)" }}
          >
            <span className="w-8 text-right text-[11px] text-muted">
              {Math.round(niceMax * t)}
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>
        ))}

        {/* Các cột */}
        <div className="absolute inset-y-0 left-11 right-0 flex items-end gap-3">
          {data.map((d) => {
            const sum = d.success + d.failed;
            return (
              <div
                key={d.day}
                className="flex h-full flex-1 items-end justify-center"
              >
                <div
                  title={`${d.day}: ${d.success} successful, ${d.failed} failed`}
                  className="flex w-full max-w-11 flex-col overflow-hidden rounded-t-md"
                  style={{ height: `${(sum / niceMax) * 100}%` }}
                >
                  <div
                    className="bg-rose-500"
                    style={{ flex: `${d.failed} 1 0%` }}
                  />
                  <div
                    className="bg-sky-500"
                    style={{ flex: `${d.success} 1 0%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="ml-11 mt-2 flex gap-3">
        {data.map((d) => (
          <span
            key={d.day}
            className="flex-1 text-center text-[12px] text-muted"
          >
            {d.day}
          </span>
        ))}
      </div>
    </Card>
  );
}
