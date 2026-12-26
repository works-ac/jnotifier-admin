import { useCallback, useState } from "react";
import useAppAlert from "../useAppAlert";
import { updateService } from "../../services/ServiceMasterServices";
import useCaptcha from "../useCaptcha";
import { useSelector } from "react-redux";
import { validateServiceMasterFields } from "./useAddNewServiceMasterModal";

function useEditServiceMasterModal(serviceDetails, onSuccess, onClose) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [payload, setPayload] = useState(() => ({
    serviceId: serviceDetails?.id ?? null,
    serviceName: serviceDetails?.serviceName ?? "",
    shortDescription: serviceDetails?.shortDescription ?? "",
    isActive: serviceDetails?.isActive ?? true,
    isDeleted: serviceDetails?.isDeleted ?? false,
  }));
  const [captcha, setCaptcha] = useState("");
  const { alert, handleAlertOnClose, reset, showErrorMsg } = useAppAlert();
  const { reloadCaptcha } = useCaptcha({ autoLoad: false });
  const { captchaId } = useSelector((state) => state.captcha);

  const handleTextboxOnChange = useCallback(function (e) {
    e.preventDefault();
    const { name, value } = e.target;
    setPayload((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleActiveToggle = useCallback(function (e) {
    setPayload((prev) => ({ ...prev, isActive: e.target.checked }));
  }, []);

  const handleCaptchaChange = useCallback(function (e) {
    setCaptcha(e.target.value);
  }, []);

  const handleUpdateBtnClick = useCallback(
    async function (e) {
      if (e) e.preventDefault();

      const validationError = validateServiceMasterFields(
        payload.serviceName,
        payload.shortDescription,
      );
      if (validationError) {
        showErrorMsg(new Error(validationError));
        return;
      }

      if (!captcha || !captcha.trim()) {
        showErrorMsg(new Error("Please enter the captcha code."));
        return;
      }

      if (!captchaId) {
        showErrorMsg(
          new Error("Captcha is missing or expired. Please reload captcha."),
        );
        return;
      }

      reset();
      setIsSubmitting(true);

      try {
        await updateService({
          serviceId: payload.serviceId,
          serviceName: payload.serviceName.trim(),
          shortDescription: payload.shortDescription.trim() || null,
          isActive: payload.isActive,
          isDeleted: payload.isDeleted,
          captchaId,
          captcha: captcha.trim(),
        });
        setCaptcha("");
        if (typeof onSuccess === "function") await onSuccess();
        if (typeof onClose === "function") onClose();
      } catch (error) {
        showErrorMsg(error);
        reloadCaptcha();
        setCaptcha("");
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      payload,
      captcha,
      captchaId,
      onSuccess,
      onClose,
      reset,
      showErrorMsg,
      reloadCaptcha,
    ],
  );

  return {
    payload,
    captcha,
    handleCaptchaChange,
    alert,
    isSubmitting,
    handleUpdateBtnClick,
    handleAlertOnClose,
    handleTextboxOnChange,
    handleActiveToggle,
  };
}

export default useEditServiceMasterModal;
