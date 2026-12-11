import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { MOCK_AUDIT_EVENTS } from "@/data/audit.mock";
import { CURRENT_SESSION } from "@/data/current-admin";
import type { AuditActor, AuditEvent } from "@/types/audit";
import { AuditContext, type AuditInput } from "./audit-context";

const UNKNOWN_ACTOR: AuditActor = { name: "Unknown", email: null };

export function AuditProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<AuditEvent[]>(MOCK_AUDIT_EVENTS);
  const actorRef = useRef<AuditActor>(UNKNOWN_ACTOR);

  const setActor = useCallback((actor: AuditActor | null) => {
    actorRef.current = actor ?? UNKNOWN_ACTOR;
  }, []);

  const record = useCallback((input: AuditInput) => {
    const event: AuditEvent = {
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      actor: input.actor ?? actorRef.current,
      action: input.action,
      target: input.target,
      changes: input.changes ?? [],
      ...CURRENT_SESSION,
    };
    setEvents((prev) => [event, ...prev]);
  }, []);

  const value = useMemo(
    () => ({ events, record, setActor }),
    [events, record, setActor],
  );

  return (
    <AuditContext.Provider value={value}>{children}</AuditContext.Provider>
  );
}
