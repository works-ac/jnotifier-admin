import { useCallback, useEffect, useState } from "react";
import useAppPagination from "../core/useAppPagination";
import useAppAlert from "../useAppAlert";
import { getAllServices } from "../../services/ServiceMasterServices";

function useServiceMaster() {
  const [isLoading, setIsLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const {
    pagination,
    setPagination,
    paginationMetadata,
    setPaginationMetadata,
  } = useAppPagination();
  const [services, setServices] = useState([]);
  const { alert, handleAlertOnClose, reset, showErrorMsg } = useAppAlert();

  const fetchAllServices = useCallback(
    async function () {
      setIsLoading(true);
      reset();

      try {
        const response = await getAllServices({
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

        setServices(content);
        setPaginationMetadata(paginationData);
      } catch (error) {
        showErrorMsg(error);
        setServices([]);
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
    void fetchAllServices();
  }, [pagination]);

  return {
    handleAlertOnClose,
    setPagination,
    fetchAllServices,
    handleAddDialogOnToggle,
    showAddDialog,
    services,
    isLoading,
    alert,
    paginationMetadata,
    pagination,
  };
}

export default useServiceMaster;
