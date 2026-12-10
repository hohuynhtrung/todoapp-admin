import PageHeader from "@/components/ui/PageHeader";

type Props = { title: string; description: string; step: number };

export default function PlaceholderPage({ title, description, step }: Props) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-[14px] text-muted">
          This page will be built in{" "}
          <strong className="text-ink">step {step}</strong>.
        </p>
      </div>
    </>
  );
}
