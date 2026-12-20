import { useCallback, useRef, useState } from "react";
import { getPageViews } from "../../services/ViewsService";

function useViews(relativeUrl) {
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewsDetails, setViewsDetails] = useState(null);
  const isLoadingRef = useRef(false);
  const isRefreshingRef = useRef(false);
  const visitedPage =
    import.meta.env.VITE_PRODUCTION_ADMIN_PANEL_URL + relativeUrl;

  const handleGetPageViews = useCallback(
    async function (noticeId) {
      if (!noticeId || !relativeUrl || isLoadingRef.current) return;

      isLoadingRef.current = true;
      setIsLoading(true);
      try {
        const response = await getPageViews(`${visitedPage}/${noticeId}`);
        const data = response.data?.data ?? {};

        setViewsDetails(data);
      } catch {
        setViewsDetails(null);
      } finally {
        isLoadingRef.current = false;
        setIsLoading(false);
      }
    },
    [relativeUrl, visitedPage],
  );

  const handleRefreshPageViews = useCallback(
    async function (noticeId) {
      if (!noticeId || !relativeUrl || isRefreshingRef.current) return;

      isRefreshingRef.current = true;
      setIsRefreshing(true);
      try {
        const response = await getPageViews(`${visitedPage}/${noticeId}`);
        const data = response.data?.data ?? {};

        setViewsDetails(data);
      } catch {
        setViewsDetails(null);
      } finally {
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      }
    },
    [relativeUrl, visitedPage],
  );

  return {
    viewsDetails,
    isLoading,
    isRefreshing,
    handleRefreshPageViews,
    handleGetPageViews,
  };
}

export default useViews;
