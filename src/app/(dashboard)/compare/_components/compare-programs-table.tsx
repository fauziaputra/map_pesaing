import { CompareGapBadge } from "@/app/(dashboard)/compare/_components/compare-metrics-table";
import {
  compareAccreditation,
  compareHigherIsBetter,
  groupProgramsByCluster,
  PROGRAM_CLUSTER_LABELS,
  PROGRAM_CLUSTER_ORDER,
  type ClusterProgramGroup,
  type CompareCampusItem,
  type CompareGapResult,
} from "@/lib/compare/metrics";

const integerFormatter = new Intl.NumberFormat("id-ID");

interface ClusterCellContentProps {
  group: ClusterProgramGroup;
}

function ClusterCellContent({ group }: ClusterCellContentProps) {
  if (group.programs.length === 0) {
    return (
      <span className="text-xs italic text-[var(--color-muted)]">
        Tidak memiliki prodi di klaster ini
      </span>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {group.programs.map((program) => (
          <li
            key={program.id}
            className="flex flex-col gap-0.5 rounded-md border border-[var(--color-border)]/45 bg-[var(--color-surface-subtle)] px-2.5 py-1.5"
          >
            <span className="text-xs font-semibold text-[var(--color-text)]">
              {program.degree} {program.programName}
            </span>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--color-muted)]">
              <span>Akreditasi {program.accreditation}</span>
              <span aria-hidden="true">•</span>
              <span className="font-medium tabular-nums text-[var(--color-text)]">
                {integerFormatter.format(program.activeStudentsLatest)} mhs
              </span>
            </span>
          </li>
        ))}
      </ul>

      {group.programs.length > 1 ? (
        <p className="m-0 text-xs font-semibold tabular-nums text-[var(--color-text)]">
          Total klaster: {integerFormatter.format(group.totalStudents)} mhs (
          {group.programs.length} prodi)
        </p>
      ) : null}
    </div>
  );
}

export interface CompareProgramsTableProps {
  campusA: CompareCampusItem;
  campusB: CompareCampusItem;
}

export function CompareProgramsTable({
  campusA,
  campusB,
}: CompareProgramsTableProps) {
  const groupsA = groupProgramsByCluster(campusA.programs);
  const groupsB = groupProgramsByCluster(campusB.programs);

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="compare-programs-heading"
      className="responsive-table-region surface-card"
    >
      <table className="responsive-table">
        <caption>
          Rincian Program Studi Irisan (SI, SIA, Informatika)
        </caption>
        <thead>
          <tr>
            <th scope="col">Klaster Prodi</th>
            <th scope="col">{campusA.shortName}</th>
            <th scope="col">{campusB.shortName}</th>
            <th scope="col">Selisih Mahasiswa Klaster</th>
          </tr>
        </thead>
        <tbody>
          {PROGRAM_CLUSTER_ORDER.map((cluster) => {
            const groupA = groupsA[cluster];
            const groupB = groupsB[cluster];
            const hasA = groupA.programs.length > 0;
            const hasB = groupB.programs.length > 0;

            let clusterGap: CompareGapResult;
            let accreditationNote: string | null = null;

            if (!hasA && !hasB) {
              clusterGap = {
                leader: "neutral",
                summaryText: "Keduanya tidak memiliki klaster ini",
                detailText: null,
              };
            } else if (hasA && !hasB) {
              clusterGap = {
                leader: "A",
                summaryText: `${campusA.shortName} unggul (${integerFormatter.format(groupA.totalStudents)} mhs, lawan tidak ada)`,
                detailText: null,
              };
            } else if (!hasA && hasB) {
              clusterGap = {
                leader: "B",
                summaryText: `${campusB.shortName} unggul (${integerFormatter.format(groupB.totalStudents)} mhs, lawan tidak ada)`,
                detailText: null,
              };
            } else {
              clusterGap = compareHigherIsBetter({
                valueA: groupA.totalStudents,
                valueB: groupB.totalStudents,
                labelA: campusA.shortName,
                labelB: campusB.shortName,
                unit: "integer",
                suffix: "mhs",
              });

              if (
                groupA.highestAccreditation &&
                groupB.highestAccreditation
              ) {
                const accGap = compareAccreditation({
                  accreditationA: groupA.highestAccreditation,
                  accreditationB: groupB.highestAccreditation,
                  labelA: campusA.shortName,
                  labelB: campusB.shortName,
                });
                if (accGap.leader !== "tie") {
                  accreditationNote = `Akreditasi: ${accGap.summaryText}`;
                }
              }
            }

            return (
              <tr key={cluster}>
                <th scope="row">{PROGRAM_CLUSTER_LABELS[cluster]}</th>
                <td data-label={campusA.shortName}>
                  <ClusterCellContent group={groupA} />
                </td>
                <td data-label={campusB.shortName}>
                  <ClusterCellContent group={groupB} />
                </td>
                <td data-label="Selisih Mahasiswa Klaster">
                  <div className="flex flex-col items-start gap-1">
                    <CompareGapBadge gap={clusterGap} />
                    {accreditationNote ? (
                      <span className="text-[11px] text-[var(--color-muted)]">
                        {accreditationNote}
                      </span>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
