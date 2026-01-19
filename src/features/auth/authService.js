import api from "../../api/axios";

const register = async (data) => {
  const res = await api.post("/register", data);
  return res.data;
};

const login = async (data) => {
  const res = await api.post("/login", data);
  // الباك يرجع access_token وليس token
  if (res.data.access_token) {
    localStorage.setItem("token", res.data.access_token);
    // لا حاجة لضبط الهيدر يدوياً هنا لأن الـ interceptor سيقوم بذلك
  }
  return res.data;
};

const verifyOtp = async (payload) => {
  const res = await api.post("/verify-otp", payload);
  // في حالة التحقق من OTP بعد التسجيل، قد يرجع توكن أيضاً
  if (res.data.access_token) {
    localStorage.setItem("token", res.data.access_token);
  }
  return res.data;
};

const logout = async () => {
  try {
    await api.post("/logout");
  } catch (error) {
    console.warn("Logout failed on server", error);
  } finally {
    localStorage.removeItem("token");
  }
};

// هذا غير موجود في الباك الحالي كـ endpoint مستقل، 
// سنفترض أنه طلب إعادة تعيين كلمة المرور أو إعادة إرسال، 
// لكن لتجنب الأخطاء سنتركه كما هو أو نعدله لشيء موجود.
// حالياً الباك لديه /password/request-reset
const sendOtp = async (email) => {
  // const res = await api.post("/send-otp", { email });
  // سنستخدم طلب استعادة كلمة المرور كبديل لإرسال كود
  const res = await api.post("/password/request-reset", { email });
  return res.data;
};

export default { register, login, verifyOtp, logout, sendOtp };
