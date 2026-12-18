import { DecideButtons } from "@/components/admin/decide-buttons";
import { Cell, Row } from "@/components/admin/ui";
import { Badge } from "@/components/status-badge";
import { formatPhone, plural } from "@/lib/format";
import type { FundiProfile } from "@/generated/prisma/client";

export function FundisTable({ fundis }: { fundis: FundiProfile[] }) {
  return fundis.map((fundi) => (
    <Row key={fundi.id}>
      <Cell label="Fundi" main>
        <p className="font-medium">{fundi.name}</p>
        <a href={`tel:${fundi.phone}`} className="text-sm text-ink/65 hover:text-ink">
          {formatPhone(fundi.phone)}
        </a>
      </Cell>
      <Cell label="Skills">{fundi.skills.join(", ")}</Cell>
      <Cell label="Areas">{fundi.areas.join(", ")}</Cell>
      <Cell label="Experience">
        <p>{fundi.experience}</p>
        <p className="text-ink/65">
          {fundi.workType === "TEAM" ? `Team of ${fundi.teamSize}` : "Works alone"}
          {fundi.cooperative && ` · ${fundi.cooperative}`}
        </p>
      </Cell>
      <Cell label="Rating">
        {fundi.jobsDone > 0 ? (
          <>
            <p>{fundi.rating > 0 ? `${fundi.rating.toFixed(1)} / 5` : "Not rated"}</p>
            <p className="text-ink/65">{plural(fundi.jobsDone, "job")}</p>
          </>
        ) : (
          <span className="text-ink/65">New</span>
        )}
      </Cell>
      <Cell label="Status">
        {fundi.status === "APPROVED" ? (
          <Badge tone="solid">Approved</Badge>
        ) : (
          <DecideButtons kind="fundi" id={fundi.id} name={fundi.name} rejected={fundi.status === "REJECTED"} />
        )}
      </Cell>
    </Row>
  ));
}
