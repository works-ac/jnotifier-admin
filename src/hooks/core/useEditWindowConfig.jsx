import { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import { getAppConfig } from "../../services/AppService";

const DEFAULT_EDIT_WINDOW_DAYS = 7;

let cachedConfig = null;
let pendingRequest = null;

async function fetchAndCacheAppConfig() {
  if (cachedConfig) return cachedConfig;

  if (!pendingRequest) {
    pendingRequest = getAppConfig()
      .then((response) => {
        const data = response?.data?.data ?? {};
        const parsedDays = Number(data.editWindowDays);
        const editWindowDays = Number.isFinite(parsedDays)
          ? parsedDays
          : DEFAULT_EDIT_WINDOW_DAYS;

        let serverOffsetMs = 0;
        if (data.serverTime && dayjs(data.serverTime).isValid()) {
          serverOffsetMs = dayjs(data.serverTime).valueOf() - Date.now();
        }

        cachedConfig = { editWindowDays, serverOffsetMs };
        return cachedConfig;
      })
      .catch(() => ({
        editWindowDays: DEFAULT_EDIT_WINDOW_DAYS,
        serverOffsetMs: 0,
      }))
      .finally(() => {
        pendingRequest = null;
      });
  }

  return pendingRequest;
}

/**
 * Fetches and caches the backend edit-window configuration (`editWindowDays`,
 * defaulting to 7) and exposes a timezone-safe `isEditLocked(createdAt)` helper.
 */
function useEditWindowConfig() {
  const [config, setConfig] = useState(
    () =>
      cachedConfig ?? {
        editWindowDays: DEFAULT_EDIT_WINDOW_DAYS,
        serverOffsetMs: 0,
      },
  );

  useEffect(() => {
    let active = true;

    fetchAndCacheAppConfig().then((resolved) => {
      if (active) {
        setConfig(resolved);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const isEditLocked = useCallback(
    (createdAt) => {
      if (!createdAt) return false;

      const created = dayjs(createdAt);
      if (!created.isValid()) return false;

      if (config.editWindowDays <= 0) return true;

      const deadlineMs = created.add(config.editWindowDays, "day").valueOf();
      const estimatedServerNowMs = Date.now() + config.serverOffsetMs;
      return estimatedServerNowMs > deadlineMs;
    },
    [config.editWindowDays, config.serverOffsetMs],
  );

  return {
    editWindowDays: config.editWindowDays,
    isEditLocked,
  };
}

export default useEditWindowConfig;
