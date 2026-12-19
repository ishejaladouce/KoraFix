import { DecideButtons } from "@/components/admin/decide-buttons";
import { Cell, Row } from "@/components/admin/ui";
import { Badge } from "@/components/status-badge";
import { formatPhone } from "@/lib/format";
import type { FundiProfile } from "@/generated/prisma/client";
import { getT } from "@/i18n/server";

export async function FundisTable({ fundis }: { fundis: FundiProfile[] }) {
  const t = await getT();
  return fundis.map((fundi) => (
    <Row key={fundi.id}>
      <Cell label={t("Fundi")} main>
        <p className="font-medium">{fundi.name}</p>
        <a href={`tel:${fundi.phone}`} className="text-sm text-fg/65 hover:text-fg">
          {formatPhone(fundi.phone)}
        </a>
      </Cell>
      <Cell label={t("Skills")}>{fundi.skills.map(t.say).join(", ")}</Cell>
      <Cell label={t("Areas")}>{fundi.areas.join(", ")}</Cell>
      <Cell label={t("Experience")}>
        <p>{t.say(fundi.experience)}</p>
        <p className="text-fg/65">
          {fundi.workType === "TEAM" ? t("Team of {}", fundi.teamSize ?? 2) : t("Works alone")}
          {fundi.cooperative && ` · ${fundi.cooperative}`}
        </p>
      </Cell>
      <Cell label={t("Rating")}>
        {fundi.jobsDone > 0 ? (
          <>
            <p>{fundi.rating > 0 ? `${fundi.rating.toFixed(1)} / 5` : t("Not rated")}</p>
            <p className="text-fg/65">{t.count(fundi.jobsDone, "{} job", "{} jobs")}</p>
          </>
        ) : (
          <span className="text-fg/65">{t("New")}</span>
        )}
      </Cell>
      <Cell label={t("Status")}>
        {fundi.status === "APPROVED" ? (
          <Badge tone="solid">{t("Approved")}</Badge>
        ) : (
          <DecideButtons kind="fundi" id={fundi.id} name={fundi.name} rejected={fundi.status === "REJECTED"} />
        )}
      </Cell>
    </Row>
  ));
}
