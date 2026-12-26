import { useCallback, useEffect, useState } from "react";
import { getAllFeedbacks } from "../../services/FeedbackService";
import useAppAlert from "../useAppAlert";

function useFeedbackMgmt() {
  const { alert, handleAlertOnClose, reset, showErrorMsg } = useAppAlert();
  const [feedbacks, setFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [paginationMetadata, setPaginationMetadata] = useState({
    totalElements: 0,
    totalPages: 0,
  });

  const fetchFeedbacks = useCallback(
    async (page = pagination.pageIndex, size = pagination.pageSize) => {
      setIsLoading(true);
      reset();
      try {
        const res = await getAllFeedbacks({ page, size });
        const pageData = res?.data?.data?.feedbacks || {};
        setFeedbacks(pageData.content || []);
        setPaginationMetadata({
          totalElements: pageData.totalElements ?? 0,
          totalPages: pageData.totalPages ?? 0,
        });
      } catch (err) {
        showErrorMsg(err);
        setFeedbacks([]);
      } finally {
        setIsLoading(false);
      }
    },
    [pagination.pageIndex, pagination.pageSize, reset, showErrorMsg],
  );

  useEffect(() => {
    fetchFeedbacks(pagination.pageIndex, pagination.pageSize);
  }, [pagination.pageIndex, pagination.pageSize]);

  return {
    alert,
    handleAlertOnClose,
    feedbacks,
    isLoading,
    pagination,
    setPagination,
    paginationMetadata,
    fetchFeedbacks,
  };
}

export default useFeedbackMgmt;
