import ApplicationApi from "../api/ApplicationApi";

const FREELANCE_JOBS_BASE_URL = "/admin/freelance-jobs/";

export async function createFreelanceJob(payload) {
  return await ApplicationApi.post(FREELANCE_JOBS_BASE_URL + "add", payload);
}

export async function bulkCreateFreelanceJobs(formData) {
  return await ApplicationApi.post(FREELANCE_JOBS_BASE_URL + "bulk", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

export async function parseBulkFreelanceExcel(file) {
  const formData = new FormData();
  formData.append("file", file);
  return await ApplicationApi.post(
    FREELANCE_JOBS_BASE_URL + "bulk/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
}

export async function getBulkFreelanceConfig() {
  return await ApplicationApi.get(FREELANCE_JOBS_BASE_URL + "bulk/config");
}

export async function downloadBulkFreelanceTemplate() {
  return await ApplicationApi.get(FREELANCE_JOBS_BASE_URL + "bulk/template", {
    responseType: "blob",
  });
}

export async function updateFreelanceJob(id, payload) {
  return await ApplicationApi.put(FREELANCE_JOBS_BASE_URL + id, payload);
}

export async function getAllFreelanceJobs(payload) {
  const page = payload?.page ?? 0;
  const size = payload?.size ?? 10;

  return await ApplicationApi.get(FREELANCE_JOBS_BASE_URL + "list", {
    params: { page, size },
  });
}

export async function archiveFreelanceJob(id) {
  return await ApplicationApi.patch(FREELANCE_JOBS_BASE_URL + id + "/archive");
}

export async function activateFreelanceJob(id) {
  return await ApplicationApi.patch(FREELANCE_JOBS_BASE_URL + id + "/activate");
}

export async function deleteFreelanceJob(id) {
  return await ApplicationApi.delete(FREELANCE_JOBS_BASE_URL + id);
}
