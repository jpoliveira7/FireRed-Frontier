-- Arena 74.3: read-only recovery coverage. No snapshot contents, account IDs or credentials.
WITH history_counts AS (
 SELECT uid, count(*) AS versions
 FROM arena_league.adventure_history
 GROUP BY uid
), coverage AS (
 SELECT a.uid, a.revision,
        (a.previous IS NOT NULL AND length(a.previous)>2) AS has_previous,
        coalesce(h.versions,0) AS history_versions
 FROM arena_league.adventure a
 LEFT JOIN history_counts h ON h.uid=a.uid
)
SELECT count(*) AS cloud_saves,
 count(*) FILTER (WHERE has_previous) AS legacy_previous_available,
 count(*) FILTER (WHERE history_versions>0) AS saves_with_history,
 count(*) FILTER (WHERE revision>1 AND NOT has_previous AND history_versions=0) AS revised_saves_without_recovery,
 count(*) FILTER (WHERE history_versions>10) AS history_over_limit,
 (SELECT count(*) FROM arena_league.adventure_history) AS history_versions_total,
 (SELECT count(*) FROM arena_league.adventure_history h
  LEFT JOIN arena_league.adventure a ON a.uid=h.uid
  WHERE a.uid IS NULL OR h.revision>=a.revision) AS orphan_or_invalid_history,
 (SELECT count(*) FROM public.arena_progress_backup_v1) AS separate_backup_rows
FROM coverage;
