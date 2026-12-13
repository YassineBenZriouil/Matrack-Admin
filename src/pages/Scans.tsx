import { useMemo } from "react";

import { plateForDisplay } from "@shared/model";
import { useI18n } from "../i18n/admin";
import { PageHeader, StatusBadge, TableState } from "../components/ui";
import { formatDateTime } from "../lib/dates";
import { fullName, latestScansQuery, type ScanDoc, type UserDoc, useLive, usersQuery } from "../lib/data";

export function Scans() {
    const scans = useLive<ScanDoc>(latestScansQuery);
    const users = useLive<UserDoc>(usersQuery);
    const { t } = useI18n();
    const userById = useMemo(() => new Map(users.items.map((u) => [u.id, u])), [users.items]);

    return (
        <>
            <PageHeader title={t.nav.scans} subtitle={t.scans.subtitle} />
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">{t.common.date}</th>
                            <th scope="col">{t.common.plate}</th>
                            <th scope="col">{t.common.agent}</th>
                            <th scope="col">{t.scans.result}</th>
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
                                    <td>{agent ? fullName(agent) || agent.email : <span className="muted">{t.scans.unknownAccount}</span>}</td>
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
                    emptyText={t.scans.empty}
                />
            </div>
        </>
    );
}
