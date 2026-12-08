import { useCallback, useEffect, useMemo } from "react";
import { getCaptcha } from "../services/SignupService";
import { useDispatch, useSelector } from "react-redux";
import { setCaptcha, setCaptchaLoading } from "../redux/slices/CaptchaSlice";
import { getErrorMsg, getToastNotification } from "../helpers";
import { toast } from "react-toastify";

function useCaptcha({ autoLoad = true } = {}) {
  const dispatch = useDispatch();
  const isLoading = useSelector((state) => state.captcha.isLoading);
  const appToastOptions = useMemo(() => getToastNotification(), []);

  const reloadCaptcha = useCallback(async () => {
    dispatch(setCaptchaLoading(true));

    try {
      const response = await getCaptcha();
      const captchaImage = response.data?.data?.captchaImage ?? null;
      const captchaId = response.data?.data?.captchaId ?? null;

      dispatch(setCaptcha({ captchaId, captchaImage }));
    } catch (error) {
      const message = getErrorMsg(error);
      toast.error(message, appToastOptions);
    } finally {
      dispatch(setCaptchaLoading(false));
    }
  }, [appToastOptions, dispatch]);

  useEffect(() => {
    if (autoLoad) {
      reloadCaptcha();
    }
  }, [autoLoad, reloadCaptcha]);

  return {
    isLoading,
    reloadCaptcha,
  };
}

export default useCaptcha;
