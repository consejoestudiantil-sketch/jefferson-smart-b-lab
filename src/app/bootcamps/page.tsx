import { copy } from "@/lib/copy";
import { listBootcamps } from "@/lib/bootcamps";
import { BootcampList } from "../bootcamp-list";

export const metadata = { title: copy.bootcamps };
export const dynamic = "force-dynamic";

export default async function Bootcamps() {
  return (
    <section className="shell content stack">
      <h1>{copy.bootcamps}</h1>
      <p>{copy.bootcampDate}</p>
      <BootcampList bootcamps={await listBootcamps()} />
    </section>
  );
}
