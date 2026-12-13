import { useMemo } from "react";

import { plateForDisplay } from "@shared/model";
import { PageHeader, StatusBadge, TableState } from "../components/ui";
import { formatDateTime } from "../lib/dates";
import { fullName, latestScansQuery, type ScanDoc, type UserDoc, useLive, usersQuery } from "../lib/data";

export function Scans() {
    const scans = useLive<ScanDoc>(latestScansQuery);
    const users = useLive<UserDoc>(usersQuery);
    const userById = useMemo(() => new Map(users.items.map((u) => [u.id, u])), [users.items]);

    return (
        <>
            <PageHeader title="Scans" subtitle="Les 300 derniers scans de plaque, tous agents confondus. Lecture seule." />
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">Date</th>
                            <th scope="col">Plaque</th>
                            <th scope="col">Agent</th>
                            <th scope="col">Résultat affiché</th>
                        </tr>
                    </thead>
                    <tbody>
                        {scans.items.map((s) => {
                            const agent = userById.get(s.agentUid);
                            return (
                                <tr key={s.id}>
                                    <td className="nowrap">{formatDateTime(s.createdAt)}</td>
                                    <td>
                                        <span className="plate">{s.plate ? plateForDisplay(s.plate) : "—"}</span>
                                    </td>
                                    <td>{agent ? fullName(agent) || agent.email : <span className="muted">Compte inconnu</span>}</td>
                                    <td>{s.result ? <StatusBadge status={s.result} /> : "—"}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <TableState
                    loading={scans.loading}
                    error={scans.error}
                    empty={scans.items.length === 0}
                    emptyText="Aucun scan pour l'instant. Chaque plaque lue par un agent dans l'application apparaît ici."
                />
            </div>
        </>
    );
}
