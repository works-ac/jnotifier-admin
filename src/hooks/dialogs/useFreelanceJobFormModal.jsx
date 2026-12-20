import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import useAppAlert from "../useAppAlert";
import useTagsInput from "../core/useTagsInput";
import { FreelanceJobSchema } from "../../data/schema/FreelanceJobSchema";
import { getToastNotification } from "../../helpers";

const INITIAL_FORM = {
  title: "",
  description: "",
  tags: [],
};

function parseTags(rawTags) {
  if (typeof rawTags === "string") {
    return rawTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  if (Array.isArray(rawTags)) {
    return rawTags.map((t) => String(t).trim()).filter(Boolean);
  }
  return [];
}

function getInitialForm(initialData) {
  if (!initialData) return INITIAL_FORM;
  return {
    title: initialData.title ?? "",
    description: initialData.description ?? "",
    tags: parseTags(initialData.tags),
  };
}

function useFreelanceJobFormModal({
  initialData = null,
  onSubmitRequest,
  successMessage = "Freelance job saved successfully!",
  onSuccess,
  onClose,
  isLocked = false,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState(() => getInitialForm(initialData));
  const { alert, handleAlertOnClose, reset, showErrorMsg } = useAppAlert();
  const { handleAddTag, handleRemoveTag } = useTagsInput(setForm);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      if (isSubmitting || isLocked) return;

      reset();

      const candidate = {
        title: form.title,
        description: form.description,
        tags: form.tags.join(",").trim(),
      };

      const validation = FreelanceJobSchema.safeParse(candidate);
      if (!validation.success) {
        const message =
          validation.error?.issues?.[0]?.message ||
          "Please fill up the form correctly.";
        showErrorMsg(new Error(message));
        return;
      }

      setIsSubmitting(true);

      try {
        await onSubmitRequest({
          title: validation.data.title,
          description: validation.data.description,
          tags: validation.data.tags || "",
        });
        toast.success(successMessage, getToastNotification());
        if (!initialData) {
          setForm(INITIAL_FORM);
        }
        if (typeof onSuccess === "function") await onSuccess();
        if (typeof onClose === "function") onClose();
      } catch (error) {
        const detailsMsg = error?.response?.data?.error?.details?.[0];
        if (detailsMsg) {
          showErrorMsg({ message: detailsMsg });
        } else {
          showErrorMsg(error);
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      isSubmitting,
      isLocked,
      form,
      reset,
      showErrorMsg,
      onSubmitRequest,
      successMessage,
      initialData,
      onSuccess,
      onClose,
    ],
  );

  return {
    form,
    setForm,
    alert,
    isSubmitting,
    handleChange,
    handleAddTag,
    handleRemoveTag,
    handleSubmit,
    handleAlertOnClose,
  };
}

export default useFreelanceJobFormModal;
