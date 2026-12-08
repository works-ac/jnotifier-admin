import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  captchaId: null,
  captchaImage: null,
  isLoading: false,
};

export const captchaSlice = createSlice({
  name: "captcha",
  initialState,
  reducers: {
    setCaptcha: (state, action) => {
      state.captchaId = action.payload.captchaId;
      state.captchaImage = action.payload.captchaImage;
    },
    setCaptchaLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    clearCaptcha: (state) => {
      state.captchaId = null;
      state.captchaImage = null;
      state.isLoading = false;
    },
  },
});

export const { clearCaptcha, setCaptcha, setCaptchaLoading } =
  captchaSlice.actions;
export default captchaSlice.reducer;
