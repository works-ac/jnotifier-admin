import ApplicationApi from "../api/ApplicationApi";

const STATE_MASTER_BASE_URI = "/states/master/";

export async function getAllStates(payload) {
  return await ApplicationApi.get(STATE_MASTER_BASE_URI + "list", {
    params: payload,
  });
}

export async function addNewState(payload) {
  return await ApplicationApi.post(STATE_MASTER_BASE_URI + "add", payload);
}

export async function updateState(payload) {
  return await ApplicationApi.put(STATE_MASTER_BASE_URI + "update", payload);
}

export async function markStateAsArchive(stateId) {
  return await ApplicationApi.patch(
    STATE_MASTER_BASE_URI + "mark/archive/" + stateId,
  );
}

export async function markStateAsActive(stateId) {
  return await ApplicationApi.patch(
    STATE_MASTER_BASE_URI + "mark/active/" + stateId,
  );
}

export async function deleteState(stateId) {
  return await ApplicationApi.delete(
    STATE_MASTER_BASE_URI + "mark/delete/" + stateId,
  );
}
