import { notFound } from "next/navigation";
import { requireAdmin } from "@/app/lib/adminSession";
import { getContent, listVersions } from "@/app/lib/content";
import { formatDate } from "@/app/lib/formatDate";
import Editor from "../../_ui/Editor";
import { rubriques } from "../../_ui/rubriques";

type Props = { params: Promise<{ rubrique: string }>; searchParams: Promise<{ ouvrir?: string | string[] }> };

export default async function RubriquePage({ params, searchParams }: Props) {
  await requireAdmin();
  const [{ rubrique }, { ouvrir }] = await Promise.all([params, searchParams]);
  const current = rubriques.find(({ slug }) => slug === rubrique);
  if (!current) notFound();

  const { docs, meta, ready } = await getContent();
  const versions = ready ? await listVersions(current.key) : [];
  const open = typeof ouvrir === "string" ? ouvrir : undefined;

  return (
    <Editor
      key={`${current.key}:${open ?? ""}`}
      docKey={current.key}
      label={current.label}
      description={current.description}
      seenAt={current.seenAt}
      initial={docs[current.key]}
      version={meta[current.key].version}
      versions={versions.map(({ id, created_at }) => ({ id, date: formatDate(created_at) }))}
      suggestions={docs.technologies.items.map(({ name }) => name)}
      open={open}
      ready={ready}
    />
  );
}
