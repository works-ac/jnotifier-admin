import { useCallback, useEffect, useState } from "react";
import useAppPagination from "../core/useAppPagination";
import useAppAlert from "../useAppAlert";
import { getAllStates } from "../../services/StateMasterServices";

function useStateMaster() {
  const [isLoading, setIsLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const {
    pagination,
    setPagination,
    paginationMetadata,
    setPaginationMetadata,
  } = useAppPagination();
  const [states, setStates] = useState([]);
  const { alert, handleAlertOnClose, reset, showErrorMsg } = useAppAlert();

  const fetchAllStates = useCallback(
    async function () {
      setIsLoading(true);
      reset();

      try {
        const response = await getAllStates({
          page: pagination.pageIndex,
          size: pagination.pageSize,
        });

        const content = response.data?.data?.list?.content || [];
        const paginationData = {
          pageNo: response.data?.data?.list?.pageNo ?? -1,
          totalPages: response.data?.data?.list?.totalPages ?? -1,
          last: response.data?.data?.list?.last ?? true,
          totalElements: response.data?.data?.list?.totalElements ?? -1,
        };

        setStates(content);
        setPaginationMetadata(paginationData);
      } catch (error) {
        showErrorMsg(error);
        setStates([]);
      } finally {
        setIsLoading(false);
      }
    },
    [pagination],
  );

  const handleAddDialogOnToggle = useCallback(function () {
    setShowAddDialog((prev) => !prev);
  }, []);

  useEffect(() => {
    void fetchAllStates();
  }, [pagination]);

  return {
    handleAlertOnClose,
    setPagination,
    fetchAllStates,
    handleAddDialogOnToggle,
    showAddDialog,
    states,
    isLoading,
    alert,
    paginationMetadata,
    pagination,
  };
}

export default useStateMaster;
