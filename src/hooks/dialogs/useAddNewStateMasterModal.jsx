import { useCallback, useState } from "react";
import useAppAlert from "../useAppAlert";
import { addNewState } from "../../services/StateMasterServices";
import useCaptcha from "../useCaptcha";
import { useSelector } from "react-redux";

export const STATE_ALPHA_SPACE_REGEX = /^[A-Za-z0-9 ]+$/;

export function validateStateMasterFields(stateName, capitalCityName) {
  const trimmedState = (stateName || "").trim();
  if (!trimmedState) {
    return "State name is required.";
  }
  if (trimmedState.length > 48) {
    return "State name cannot exceed 48 characters.";
  }
  if (!STATE_ALPHA_SPACE_REGEX.test(trimmedState)) {
    return "State name can only contain letters, numbers, and spaces.";
  }

  const trimmedCapital = (capitalCityName || "").trim();
  if (trimmedCapital.length > 48) {
    return "Capital city name cannot exceed 48 characters.";
  }
  if (trimmedCapital && !STATE_ALPHA_SPACE_REGEX.test(trimmedCapital)) {
    return "Capital city name can only contain letters, numbers, and spaces.";
  }

  return null;
}

function useAddNewStateMasterModal(onSuccess, onClose) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [payload, setPayload] = useState({
    stateName: "",
    capitalCityName: "",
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
        await addNewState({
          stateName: payload.stateName.trim(),
          capitalCityName: payload.capitalCityName.trim() || null,
          captchaId,
          captcha: captcha.trim(),
        });
        setPayload({ stateName: "", capitalCityName: "" });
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

export default useAddNewStateMasterModal;
