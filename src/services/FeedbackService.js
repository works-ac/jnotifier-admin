import ApplicationApi from "../api/ApplicationApi";

export async function getAllFeedbacks({ page = 0, size = 10 } = {}) {
  return await ApplicationApi.get("/sa/feedbacks", {
    params: { page, size },
  });
}

export async function getFeedbackById(id) {
  return await ApplicationApi.get(`/sa/feedbacks/${id}`);
}

export async function markFeedbackAsAbusive(id) {
  return await ApplicationApi.patch(`/sa/feedbacks/${id}/abuse`);
}
