import { useCallback, useState } from "react";

function useUtilities() {
  const [showWhatsAppLinkGenDialog, setShowWhatsAppLinkGenDialog] =
    useState(false);
  const [showEmailLinkGenDialog, setShowEmailLinkGenDialog] = useState(false);

  const handleWhatsAppLinkGenDialog = useCallback(function () {
    setShowWhatsAppLinkGenDialog((prev) => !prev);
  }, []);

  const handleEmailLinkGenDialog = useCallback(function () {
    setShowEmailLinkGenDialog((prev) => !prev);
  }, []);

  return {
    showWhatsAppLinkGenDialog,
    handleWhatsAppLinkGenDialog,
    showEmailLinkGenDialog,
    handleEmailLinkGenDialog,
  };
}

export default useUtilities;
