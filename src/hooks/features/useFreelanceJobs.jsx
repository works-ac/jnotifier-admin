import { useCallback, useEffect, useState } from "react";
import useAppPagination from "../core/useAppPagination";
import useAppAlert from "../useAppAlert";
import { getAllFreelanceJobs } from "../../services/FreelanceJobService";

function useFreelanceJobs() {
  const [isLoading, setIsLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const {
    pagination,
    setPagination,
    paginationMetadata,
    setPaginationMetadata,
  } = useAppPagination();
  const [freelanceJobs, setFreelanceJobs] = useState([]);
  const { alert, handleAlertOnClose, reset, showErrorMsg } = useAppAlert();

  const fetchAllFreelanceJobs = useCallback(async () => {
    setIsLoading(true);
    reset();

    try {
      const response = await getAllFreelanceJobs({
        page: pagination.pageIndex,
        size: pagination.pageSize,
      });

      const listData = response.data?.data?.list ?? {};
      const content = listData.content || [];
      const paginationData = {
        pageNo: listData.pageNo ?? -1,
        totalPages: listData.totalPages ?? -1,
        last: listData.last ?? true,
        totalElements: listData.totalElements ?? 0,
      };

      setFreelanceJobs(content);
      setPaginationMetadata(paginationData);
    } catch (error) {
      showErrorMsg(error);
      setFreelanceJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, [pagination, reset, setPaginationMetadata, showErrorMsg]);

  const handleAddDialogToggle = useCallback(() => {
    setShowAddDialog((prev) => !prev);
  }, []);

  useEffect(() => {
    let active = true;

    getAllFreelanceJobs({
      page: pagination.pageIndex,
      size: pagination.pageSize,
    })
      .then((response) => {
        if (!active) return;
        const listData = response.data?.data?.list ?? {};
        const content = listData.content || [];
        const paginationData = {
          pageNo: listData.pageNo ?? -1,
          totalPages: listData.totalPages ?? -1,
          last: listData.last ?? true,
          totalElements: listData.totalElements ?? 0,
        };
        setFreelanceJobs(content);
        setPaginationMetadata(paginationData);
      })
      .catch((error) => {
        if (!active) return;
        showErrorMsg(error);
        setFreelanceJobs([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pagination, setPaginationMetadata, showErrorMsg]);

  return {
    alert,
    handleAlertOnClose,
    isLoading,
    freelanceJobs,
    pagination,
    setPagination,
    paginationMetadata,
    showAddDialog,
    handleAddDialogToggle,
    fetchAllFreelanceJobs,
  };
}

export default useFreelanceJobs;
