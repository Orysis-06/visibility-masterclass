import { useEffect, useState } from "react";
import {
  // fetchDashboardSummary,
  fetchRegistrations,
} from "../services/dashboardService";

export const REGISTRATIONS_PAGE_SIZE = 25;

/*
export function useDashboardSummary() {
  const [result, setResult] = useState({ requestId: -1, summary: null, error: "" });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;
    fetchDashboardSummary()
      .then((summary) => {
        if (active) setResult({ requestId: reloadCount, summary, error: "" });
      })
      .catch((loadError) => {
        if (active) {
          setResult({
            requestId: reloadCount,
            summary: null,
            error: loadError.message || "Unable to load dashboard totals.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [reloadCount]);

  const isCurrent = result.requestId === reloadCount;
  return {
    summary: isCurrent ? result.summary : null,
    loading: !isCurrent,
    error: isCurrent ? result.error : "",
    reload: () => setReloadCount((count) => count + 1),
  };
}
*/

export function useRegistrations(filters, page) {
  const [result, setResult] = useState({ requestKey: "", registrations: [], total: 0, error: "" });
  const [reloadCount, setReloadCount] = useState(0);
  const filtersKey = JSON.stringify(filters);
  const requestKey = `${filtersKey}:${page}:${reloadCount}`;

  useEffect(() => {
    let active = true;
    fetchRegistrations({
      filters: JSON.parse(filtersKey),
      page,
      pageSize: REGISTRATIONS_PAGE_SIZE,
    })
      .then((result) => {
        if (active) {
          setResult({ requestKey, ...result, error: "" });
        }
      })
      .catch((loadError) => {
        if (active) {
          setResult({
            requestKey,
            registrations: [],
            total: 0,
            error: loadError.message || "Unable to load registrations.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [filtersKey, page, reloadCount, requestKey]);

  const isCurrent = result.requestKey === requestKey;
  return {
    registrations: isCurrent ? result.registrations : [],
    total: isCurrent ? result.total : 0,
    loading: !isCurrent,
    error: isCurrent ? result.error : "",
    reload: () => setReloadCount((count) => count + 1),
  };
}
