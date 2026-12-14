"use client";

import { useState } from "react";
import type { Fundi } from "@/lib/types";
import { DataTable, smallButton, td } from "@/components/admin/ui";

type State = "verified" | "pending" | "rejected";

export function FundisTable({ fundis }: { fundis: Fundi[] }) {
  const [state, setState] = useState<Record<string, State>>(() =>
    Object.fromEntries(fundis.map((fundi) => [fundi.id, fundi.verified ? "verified" : "pending"])),
  );

  return (
    <DataTable head={["Name", "Skills", "Areas", "Rating", "Status"]}>
      {fundis.map((fundi) => (
        <tr key={fundi.id}>
          <td className={td}>
            <p className="font-medium">{fundi.name}</p>
            <p className="text-xs text-ink/50">
              {fundi.phone} · {fundi.experience}
              {fundi.workType === "team" ? ` · Team of ${fundi.teamSize}` : ""}
            </p>
          </td>
          <td className={td}>{fundi.skills.join(", ")}</td>
          <td className={td}>{fundi.areas.join(", ")}</td>
          <td className={td}>{fundi.jobsDone > 0 ? `${fundi.rating.toFixed(1)} ★` : "New"}</td>
          <td className={td}>
            {state[fundi.id] === "pending" ? (
              <div className="flex gap-2">
                {/* TODO (backend): save the decision */}
                <button
                  type="button"
                  onClick={() => setState({ ...state, [fundi.id]: "verified" })}
                  className={`${smallButton} bg-ink text-cream hover:bg-ink/85`}
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => setState({ ...state, [fundi.id]: "rejected" })}
                  className={`${smallButton} border border-ink/15 hover:border-ink`}
                >
                  Reject
                </button>
              </div>
            ) : (
              <span className={`text-xs ${state[fundi.id] === "verified" ? "text-ink" : "text-red-700"}`}>
                {state[fundi.id] === "verified" ? "Verified" : "Rejected"}
              </span>
            )}
          </td>
        </tr>
      ))}
    </DataTable>
  );
}