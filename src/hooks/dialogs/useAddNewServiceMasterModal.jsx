import { useCallback, useState } from "react";
import useAppAlert from "../useAppAlert";
import { addNewService } from "../../services/ServiceMasterServices";
import useCaptcha from "../useCaptcha";
import { useSelector } from "react-redux";

export const SERVICE_NAME_REGEX = /^[A-Za-z0-9 (),/\-]+$/;
export const SHORT_DESC_REGEX = /^[A-Za-z0-9 (),/'.&\-]+$/;

export function validateServiceMasterFields(serviceName, shortDescription) {
  const trimmedName = (serviceName || "").trim();
  if (!trimmedName) {
    return "Service name is required.";
  }
  if (trimmedName.length > 64) {
    return "Service name cannot exceed 64 characters.";
  }
  if (!SERVICE_NAME_REGEX.test(trimmedName)) {
    return "Service name can only contain letters, numbers, spaces, parentheses (), commas (,), hyphens (-), and forward slashes (/).";
  }

  const trimmedDesc = (shortDescription || "").trim();
  if (trimmedDesc.length > 128) {
    return "Short description cannot exceed 128 characters.";
  }
  if (trimmedDesc && !SHORT_DESC_REGEX.test(trimmedDesc)) {
    return "Short description can only contain letters, numbers, spaces, parentheses (), commas (,), hyphens (-), forward slashes (/), apostrophes ('), periods (.), and ampersands (&).";
  }

  return null;
}

function useAddNewServiceMasterModal(onSuccess, onClose) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [payload, setPayload] = useState({
    serviceName: "",
    shortDescription: "",
  });
  const [captcha, setCaptcha] = useState("");
  const { alert, handleAlertOnClose, reset, showErrorMsg } = useAppAlert();
  const { reloadCaptcha } = useCaptcha({ autoLoad: false });
  const { captchaId } = useSelector((state) => state.captcha);

  const handleTextboxOnChange = useCallback(function (e) {
    e.preventDefault();
    const { name, value } = e.target;
    setPayload((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleCaptchaChange = useCallback(function (e) {
    setCaptcha(e.target.value);
  }, []);

  const handleAddBtnClick = useCallback(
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
        await addNewService({
          serviceName: payload.serviceName.trim(),
          shortDescription: payload.shortDescription.trim() || null,
          captchaId,
          captcha: captcha.trim(),
        });
        setPayload({ serviceName: "", shortDescription: "" });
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
    handleAddBtnClick,
    handleAlertOnClose,
    handleTextboxOnChange,
  };
}

export default useAddNewServiceMasterModal;
