import { Company } from "@/types";
import axiosInstance from "./axiosInstance";

export const getSuppliersList = async (
  pageNo: number,
  pageSize: number,
  name?: string
) => {
  const res = await axiosInstance.get(`/zhc/supplier/list`, {
    params: {
      pageNo,
      pageSize,
      name,
    },
  });

  return res.data;
};

export const addSupplyer = async (info: Company) => {
  const res = await axiosInstance.post(`/zhc/supplier/add`, {
    ...info,
  });

  return res.data;
};

export const updateSupplyer = async (id: string, info: Company) => {
  const res = await axiosInstance.post(`/zhc/supplier/update`, {
    ...info,
    id,
  });

  return res.data;
};

export const deleteSupplyer = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/supplier/del`, {
    params: {
      id,
    },
  });

  return res.data;
};

export const getSuppliersYFList = async (projectId: string) => {
  const res = await axiosInstance.get(
    `/zhc/supplier/listYfSupplier?projectId=${projectId}`
  );

  return res.data;
};

export const getSupplierDetailById = async (id: string) => {
  const res = await axiosInstance.get("/zhc/supplier/detail", {
    params: { id },
  });

  return res.data;
};
