import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isDisabled: false,
};

export const fileSlice = createSlice({
  name: "file",
  initialState,
  reducers: {
    toggleState: (state) => {
      state.isDisabled = !state.isDisabled;
    },
    setDisabled: (state, action) => {
      state.isDisabled = Boolean(action.payload);
    },
  },
});

export const { toggleState, setDisabled } = fileSlice.actions;
export default fileSlice.reducer;
