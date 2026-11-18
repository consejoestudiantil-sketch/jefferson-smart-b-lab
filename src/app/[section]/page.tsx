import { notFound } from "next/navigation";
import { copy, sections } from "@/lib/copy";

export function generateStaticParams() {
  return sections.map(([, path]) => ({ section: path.slice(1) }));
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return { title: sections.find(([, path]) => path === `/${section}`)?.[0] };
}

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const page = sections.find(([, path]) => path === `/${section}`);
  if (!page) notFound();
  return <section className="shell content stack"><h1>{page[0]}</h1><p>{copy.loadingContent}</p></section>;
}
