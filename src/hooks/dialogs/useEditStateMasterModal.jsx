import { useCallback, useState } from "react";
import useAppAlert from "../useAppAlert";
import { updateState } from "../../services/StateMasterServices";
import useCaptcha from "../useCaptcha";
import { useSelector } from "react-redux";
import { validateStateMasterFields } from "./useAddNewStateMasterModal";

function useEditStateMasterModal(stateDetails, onSuccess, onClose) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [payload, setPayload] = useState(() => ({
    stateId: stateDetails?.id ?? null,
    stateName: stateDetails?.stateName ?? "",
    capitalCityName: stateDetails?.capitalCityName ?? "",
    isActive: stateDetails?.isActive ?? true,
    isDeleted: stateDetails?.isDeleted ?? false,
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

      const validationError = validateStateMasterFields(
        payload.stateName,
        payload.capitalCityName,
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
        await updateState({
          stateId: payload.stateId,
          stateName: payload.stateName.trim(),
          capitalCityName: payload.capitalCityName.trim() || null,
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

export default useEditStateMasterModal;
