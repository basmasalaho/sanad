import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import authService from "./authService";

export const registerUser = createAsyncThunk(
  "auth/register",
  async (data, thunkAPI) => {
    try {
      return await authService.register(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "فشل التسجيل");
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (data, thunkAPI) => {
    try {
      return await authService.login(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "خطأ في تسجيل الدخول");
    }
  }
);

export const sendOtp = createAsyncThunk(
  "auth/sendOtp",
  async (email, thunkAPI) => {
    try {
      return await authService.sendOtp(email);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "فشل إرسال OTP");
    }
  }
);

export const verifyOtp = createAsyncThunk(
  "auth/verifyOtp",
  async (payload, thunkAPI) => {
    try {
      return await authService.verifyOtp(payload);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "فشل التحقق من OTP"
      );
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  return await authService.logout();
});

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, isLoading: false, error: null },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (s) => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(registerUser.fulfilled, (s, a) => {
        s.isLoading = false;
        if (a.payload && a.payload.user) {
          s.user = a.payload.user;
        }
      })
      .addCase(registerUser.rejected, (s, a) => {
        s.isLoading = false;
        s.error = a.payload;
      })

      // login
      .addCase(loginUser.pending, (s) => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(loginUser.fulfilled, (s, a) => {
        s.isLoading = false;
        // المستخدم قد يكون داخل a.payload.user أو a.payload مباشرة حسب الباك
        s.user = a.payload.user || a.payload; 
      })
      .addCase(loginUser.rejected, (s, a) => {
        s.isLoading = false;
        s.error = a.payload;
      })

      // OTP
      .addCase(sendOtp.pending, (s) => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(sendOtp.fulfilled, (s) => {
        s.isLoading = false;
      })
      .addCase(sendOtp.rejected, (s, a) => {
        s.isLoading = false;
        s.error = a.payload;
      })

      .addCase(verifyOtp.fulfilled, (s, a) => {
        s.user = a.payload.user;
      })

      // logout
      .addCase(logoutUser.fulfilled, (s) => {
        s.user = null;
        s.error = null;
      });
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;
