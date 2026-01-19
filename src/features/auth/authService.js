import api from "../../api/axios";

const register = async (data) => {
  if (data.type === "company") {
    const payload = {
      name: data.name,
      email: data.email,
      password: data.password,
      password_confirmation: data.password_confirmation,
      organization_name: data.companyName,
    };
    const res = await api.post("/register/company", payload);
    const token = res.data.access_token || res.data.token;
    if (token) {
      localStorage.setItem("token", token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
    return res.data;
  }
  const res = await api.post("/register", data);
  return res.data;
};

const login = async (data) => {
  const res = await api.post("/login", data);
  const token = res.data.access_token || res.data.token;
  if (token) {
    localStorage.setItem("token", token);
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }
  return res.data;
};

const verifyOtp = async (payload) => {
  const res = await api.post("/verify-otp", payload);
  if (res.data.access_token || res.data.token) {
    const t = res.data.access_token || res.data.token;
    localStorage.setItem("token", t);
    api.defaults.headers.common["Authorization"] = `Bearer ${t}`;
  }
  return res.data;
};

const logout = async () => {
  try {
    await api.post("/logout");
  } catch (e) {
    console.warn("Logout API failed", e);
  } finally {
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
  }
};

const sendOtp = async (email) => {
  const res = await api.post("/send-otp", { email });
  return res.data;
};

export default { register, login, verifyOtp, logout, sendOtp };
