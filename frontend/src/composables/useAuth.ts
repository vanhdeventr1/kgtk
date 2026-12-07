import { login as loginApi } from "@/api/auth.api";
import { ref } from "vue";
import { useRouter } from "vue-router";

const user = ref<any>(JSON.parse(localStorage.getItem("user") || "null"));
const isAuthenticated = ref(!!user.value);

export function useAuth() {
  const router = useRouter();
  const loading = ref(false);
  const error = ref<string | null>(null);

  const login = async (username: string, password: string) => {
    loading.value = true;
    error.value = null;

    let userData: any;
    let accessToken: string;
    try {
      const response = await loginApi({ username, password });
      const authData = response.data.data;
      userData = authData?.user;
      accessToken = authData?.access_token;

      if (!userData || !accessToken) {
        error.value = "Format respons login dari backend tidak sesuai.";
        loading.value = false;
        return;
      }

      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("user_role", String(userData.role));
      localStorage.setItem("access_token", accessToken);
      user.value = userData;
      isAuthenticated.value = true;
    } catch (err: any) {
      console.error("Login API request failed", err);
      const status = err.response?.status;
      error.value = status === 401 || status === 403
        ? "Username/email atau password salah, atau akun sedang nonaktif."
        : !err.response
          ? "Tidak dapat terhubung ke backend. Pastikan server API berjalan."
          : err.response?.data?.message || "Login gagal. Silakan coba lagi.";
      loading.value = false;
      return;
    }

    try {
      await router.replace(userData.role === 1 ? "/admin/dashboard" : "/public/dashboard");
    } catch (err) {
      console.error("Login succeeded, but the dashboard failed to load", err);
      error.value = "Login berhasil, tetapi dashboard gagal dimuat. Muat ulang halaman.";
    } finally {
      loading.value = false;
    }
  };

  const logout = async () => {
    localStorage.removeItem("user");
    localStorage.removeItem("user_role");
    localStorage.removeItem("access_token");
    user.value = null;
    isAuthenticated.value = false;
    await router.replace("/login");
  };

  const clearError = () => {
    error.value = null;
  };

  return { user, isAuthenticated, loading, error, login, logout, clearError };
}
