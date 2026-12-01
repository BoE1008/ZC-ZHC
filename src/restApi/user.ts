import { User } from "@/types";
import axiosInstance from "./axiosInstance";
import axios from "axios";

export const login = async (
  loginName: string,
  password: string,
  validateCode: string
) => {
  const res = await axiosInstance.post(
    `/zhc/user/login?loginName=${loginName}&password=${password}&validateCode=${validateCode}`
  );

  return res.data;
};

export const logout = async () => {
  const res = await axiosInstance.post(`/zhc/user/logout`);
  return res.data;
};

export const getUserList = async (
  pageNo: number,
  pageSize: number,
  deptId: string,
  userName?: string
) => {
  const res = await axiosInstance.get(
    `/zhc/user/list?pageNo=${pageNo}&pageSize=${pageSize}&userName=${userName}&deptId=${deptId}`
  );
  return res.data;
};

/** 获取全部操作员列表（操作人筛选下拉用，一次取全量） */
export const getAllUsers = async (): Promise<User[]> => {
  const res = await axiosInstance.get(`/zhc/user/list?pageNo=1&pageSize=1000`);
  return res.data?.entity?.data ?? [];
};

export const addUser = async (info: User) => {
  const res = await axiosInstance.post(`/zhc/user/add`, {
    ...info,
  });

  return res.data;
};

export const updateUser = async (info: User, id: string) => {
  const res = await axiosInstance.post(`/zhc/user/update`, {
    ...info,
    id,
  });

  return res.data;
};

export const deleteUser = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/user/del`, {
    params: {
      id,
    },
  });
  return res.data;
};

export const updatePassword = async (info) => {
  const res = await axiosInstance.post(
    `/zhc/user/update/pwd?id=${info.id}&oldPassword=${info.oldPassword}&newPassword=${info.newPassword}`
  );

  return res.data;
};

export const resetPassword = async (id: string) => {
  const res = await axiosInstance.post(`/zhc/user/reset/pwd?id=${id}`);

  return res.data;
};

export const getCodeImage = async () => {
  const res = await axios.get(`/zhc/captcha/captchaImage`, {
    responseType: "blob",
  });

  if (res?.data) return res.data;
};
