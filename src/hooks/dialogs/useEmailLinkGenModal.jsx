import { useCallback, useState } from "react";
import { EmailLinkGenData } from "../../data/EmailLinkGenData";
import { getEmailLink } from "../../helpers";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function useEmailLinkGenModal() {
  const [details, setDetails] = useState(EmailLinkGenData);
  const [emailError, setEmailError] = useState("");
  const [showCnfTxt, setShowCnfTxt] = useState(false);

  const handleTextBoxOnChange = useCallback(function (e) {
    const { name, value } = e.target;

    setDetails((prev) => ({ ...prev, [name]: value }));
    if (name === "email") {
      setEmailError("");
    }
  }, []);

  const handleSubmitBtn = useCallback(async function (email, subject, message) {
    const trimmedEmail = email?.trim() || "";
    if (!trimmedEmail) {
      setEmailError("Email is required");
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    const link = getEmailLink(trimmedEmail, subject, message);
    await navigator.clipboard.writeText(link);
    setShowCnfTxt(true);

    setTimeout(() => {
      setShowCnfTxt(false);
    }, 2000);
  }, []);

  return {
    details,
    emailError,
    showCnfTxt,
    handleTextBoxOnChange,
    handleSubmitBtn,
  };
}

export default useEmailLinkGenModal;
