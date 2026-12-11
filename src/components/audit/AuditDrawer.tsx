import Avatar from "@/components/ui/Avatar";
import DetailRow from "@/components/ui/DetailRow";
import Drawer from "@/components/ui/Drawer";
import type { AuditEvent } from "@/types/audit";
import { describeEvent } from "@/utils/audit";
import { formatDateTime } from "@/utils/format";
import ActionBadge from "./ActionBadge";

type Props = { event: AuditEvent | null; onClose: () => void };

const sectionTitle =
  "text-[12px] font-semibold uppercase tracking-wide text-muted";

export default function AuditDrawer({ event, onClose }: Props) {
  return (
    <Drawer open={event !== null} onClose={onClose} title="Event details">
      {event && (
        <>
          <p className="text-[17px] font-semibold leading-snug">
            {describeEvent(event)}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <ActionBadge action={event.action} />
            <span className="text-[13px] text-muted">
              {formatDateTime(event.at)}
            </span>
          </div>

          <section className="mt-7">
            <h3 className={sectionTitle}>Actor</h3>
            <div className="mt-3 flex items-center gap-3">
              <Avatar name={event.actor.name} />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[14px] font-semibold">
                  {event.actor.name}
                </p>
                <p className="truncate text-[13px] text-muted">
                  {event.actor.email ?? "Automated system process"}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-7">
            <h3 className={sectionTitle}>Changes</h3>
            {event.changes.length > 0 ? (
              <table className="mt-2 w-full border-collapse text-[13px]">
                <thead>
                  <tr className="text-left text-muted">
                    <th className="py-2 pr-3 font-medium">Field</th>
                    <th className="py-2 pr-3 font-medium">Before</th>
                    <th className="py-2 font-medium">After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line border-t border-line">
                  {event.changes.map((c, i) => (
                    <tr key={`${c.label}-${i}`}>
                      <td className="py-2.5 pr-3 align-top font-medium">
                        {c.label}
                      </td>
                      <td className="break-words py-2.5 pr-3 align-top text-muted">
                        {c.before ?? "—"}
                      </td>
                      <td className="break-words py-2.5 align-top font-medium">
                        {c.after ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="mt-2 text-[13px] text-muted">
                No field changes were recorded for this event.
              </p>
            )}
          </section>

          <section className="mt-7">
            <h3 className={sectionTitle}>Request</h3>
            <dl className="mt-1 divide-y divide-line">
              <DetailRow label="IP address">
                <span className="font-mono text-[13px]">{event.ip}</span>
              </DetailRow>
              <DetailRow label="Device">{event.device}</DetailRow>
              <DetailRow label="Location">{event.location}</DetailRow>
              <DetailRow label="Event ID">
                <span className="font-mono text-[12px]">{event.id}</span>
              </DetailRow>
            </dl>
          </section>
        </>
      )}
    </Drawer>
  );
}
