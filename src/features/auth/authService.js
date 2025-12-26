import api from "../../api/axios";

const register = async (data) => {
  const res = await api.post("/register", data);
  return res.data;
};

const login = async (data) => {
  const res = await api.post("/login", data);
  if (res.data.token) {
    localStorage.setItem("token", res.data.token);
    api.defaults.headers.common["Authorization"] = `Bearer ${res.data.token}`;
  }
  return res.data;
};

const verifyOtp = async (payload) => {
  const res = await api.post("/verify-otp", payload);
  return res.data;
};

const logout = async () => {
  await api.post("/logout");
  localStorage.removeItem("token");
  delete api.defaults.headers.common["Authorization"];
};

const sendOtp = async (email) => {
  const res = await api.post("/send-otp", { email });
  return res.data;
};

export default { register, login, verifyOtp, logout, sendOtp };
