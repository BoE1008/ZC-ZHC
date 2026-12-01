import { Company } from "@/types";
import axiosInstance from "./axiosInstance";

export const getCustomersList = async (
  pageNo: number,
  pageSize: number,
  name?: string
) => {
  const res = await axiosInstance.get(`/zhc/custom/list`, {
    params: {
      pageNo,
      pageSize,
      name,
    },
  });

  return res.data;
};

export const getCustomersYSList = async (projectId: string) => {
  const res = await axiosInstance.get(
    `/zhc/custom/listYsCustom?projectId=${projectId}`
  );

  return res.data;
};

export const addCustomer = async (info: Company) => {
  const res = await axiosInstance.post(`/zhc/custom/add`, {
    ...info,
  });

  return res.data;
};

export const updateCustomer = async (id: string, info: Company) => {
  const res = await axiosInstance.post(`/zhc/custom/update`, {
    ...info,
    id,
  });

  return res.data;
};

export const deleteCustomer = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/custom/del`, {
    params: {
      id,
    },
  });

  return res.data;
};

export const getCustomerDetailById = async (id: string) => {
  const res = await axiosInstance.get("/zhc/custom/detail", { params: { id } });

  return res.data;
};
