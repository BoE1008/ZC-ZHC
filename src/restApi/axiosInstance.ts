import axios from "axios";
import qs from "qs";
import { notification } from "antd";
import getConfig from "next/config";
import { clearAuth } from "@/utils/auth";

const axiosInstance = axios.create({
  paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "repeat" }),
});

if (typeof window !== "undefined") {
  axiosInstance.interceptors.response.use(
    (response) => {
      // Blob / ArrayBuffer 等二进制响应直接放行，不做 code 判断
      if (
        response.config?.responseType === "blob" ||
        response.config?.responseType === "arraybuffer" ||
        response.data instanceof Blob
      ) {
        return response;
      }

      const { code, message } = response.data;
      if (code === 200) return response;

      if (code === 401) {
        // 登录态失效：先清空本系统的 cookie 与登录态，再回登录页
        clearAuth();
        const { basePath = "" } = (getConfig() as any) ?? {};
        window.location.href = `${basePath}/login`;
      } else {
        notification.error({ message });
      }
      return Promise.reject(new Error(message));
    },
    (err) => {
      notification.error({ message: "服务器异常" });
      return Promise.reject(err);
    }
  );
}

export default axiosInstance;
