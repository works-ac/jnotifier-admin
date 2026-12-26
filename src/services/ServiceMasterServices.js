import ApplicationApi from "../api/ApplicationApi";

const SERVICE_MASTER_BASE_URI = "/services/master/";

export async function getAllServices(payload) {
  return await ApplicationApi.get(SERVICE_MASTER_BASE_URI + "list", {
    params: payload,
  });
}

export async function addNewService(payload) {
  return await ApplicationApi.post(SERVICE_MASTER_BASE_URI + "add", payload);
}

export async function updateService(payload) {
  return await ApplicationApi.put(SERVICE_MASTER_BASE_URI + "update", payload);
}

export async function markServiceAsArchive(serviceId) {
  return await ApplicationApi.patch(
    SERVICE_MASTER_BASE_URI + "mark/archive/" + serviceId,
  );
}

export async function markServiceAsActive(serviceId) {
  return await ApplicationApi.patch(
    SERVICE_MASTER_BASE_URI + "mark/active/" + serviceId,
  );
}

export async function deleteService(serviceId) {
  return await ApplicationApi.delete(
    SERVICE_MASTER_BASE_URI + "mark/delete/" + serviceId,
  );
}
