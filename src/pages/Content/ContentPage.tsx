import { useSearchParams } from "react-router-dom";
import ProjectsPanel from "@/components/content/ProjectsPanel";
import TasksPanel from "@/components/content/TasksPanel";
import PageHeader from "@/components/ui/PageHeader";
import Tabs from "@/components/ui/Tabs";

type TabId = "tasks" | "projects";
const TABS: { id: TabId; label: string }[] = [
  { id: "tasks", label: "Tasks" },
  { id: "projects", label: "Projects" },
];

export default function ContentPage() {
  const [params, setParams] = useSearchParams();
  const tab: TabId = params.get("tab") === "projects" ? "projects" : "tasks";
  const owner = params.get("owner") ?? "";
  const project = params.get("project") ?? "";

  const update = (change: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    change(next);
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader
        title="User content"
        description="Browse what users have created and moderate content that breaks the rules."
      />

      <p className="mb-4 rounded-lg border border-line bg-white px-4 py-3 text-[13px] text-muted">
        This is private user content. Opening an item and every moderation
        action is recorded in the audit log.
      </p>

      <Tabs
        label="Content types"
        tabs={TABS}
        value={tab}
        onChange={(id) =>
          update((next) => {
            next.set("tab", id);
            if (id === "projects") next.delete("project"); // project không dùng được để lọc danh sách project
          })
        }
      />

      <div className="mt-6">
        {tab === "tasks" ? (
          <TasksPanel
            owner={owner}
            project={project}
            onClearOwner={() => update((next) => next.delete("owner"))}
            onClearProject={() => update((next) => next.delete("project"))}
          />
        ) : (
          <ProjectsPanel
            owner={owner}
            onClearOwner={() => update((next) => next.delete("owner"))}
            onViewTasks={(projectId) =>
              update((next) => {
                next.set("tab", "tasks");
                next.set("project", projectId);
              })
            }
          />
        )}
      </div>
    </>
  );
}
