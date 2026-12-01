/**
 * 集装箱供应商 API
 * base path: /zhc/supplier
 */
import axiosInstance from "./axiosInstance";
import { PageResult, ApiResponse } from "@/types";

// ========================
// 供应商数据模型（后端定义）
// ========================

export interface Supplier {
  id: string;
  name: string;
  contactsName?: string;
  contactsMobile?: string;
  city?: string;
  address?: string;
  bank?: string;
  bankCard?: string;
  taxationNumber?: string;
  moneyType?: string;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export type SupplierForm = Omit<
  Supplier,
  "id" | "createBy" | "createTime" | "updateBy" | "updateTime"
>;

// ========================
// 供应商 CRUD
// ========================

/**
 * 供应商分页列表
 * GET /zhc/supplier/list
 */
export const getSupplierList = async (params: {
  pageNo?: number;
  pageSize?: number;
  current?: number;
  size?: number;
  name?: string;
  city?: string;
  address?: string;
  contactsName?: string;
  contactsMobile?: string;
  bank?: string;
  bankCard?: string;
  taxationNumber?: string;
  moneyType?: string;
}) => {
  const res = await axiosInstance.get<ApiResponse<PageResult<Supplier>>>(
    "/zhc/supplier/list",
    { params },
  );
  return res.data;
};

/**
 * 获取供应商详情
 * GET /zhc/supplier/detail?id=xxx
 */
export const getSupplierDetail = async (id: string) => {
  const res = await axiosInstance.get<ApiResponse<Supplier>>("/zhc/supplier/detail", {
    params: { id },
  });
  return res.data;
};

/**
 * 新增供应商
 * POST /zhc/supplier/add
 */
export const addSupplier = async (data: SupplierForm) => {
  const res = await axiosInstance.post<ApiResponse>("/zhc/supplier/add", data);
  return res.data;
};

/**
 * 编辑供应商
 * POST /zhc/supplier/update（注意不是 PUT）
 */
export const editSupplier = async (data: SupplierForm & { id: string }) => {
  const res = await axiosInstance.post<ApiResponse>("/zhc/supplier/update", data);
  return res.data;
};

/**
 * 删除供应商
 * GET /zhc/supplier/del?id=xxx（注意不是 DELETE）
 */
export const deleteSupplier = async (id: string) => {
  const res = await axiosInstance.delete<ApiResponse>("/zhc/supplier/del", {
    params: { id },
  });
  return res.data;
};

// ========================
// 供应商辅助接口
// ========================

/**
 * 获取所有供应商（下拉框用，不分页）
 * GET /zhc/supplier/all
 */
export const getAllSuppliers = async () => {
  const res = await axiosInstance.get<ApiResponse<Supplier[]>>("/zhc/supplier/all");
  return res.data;
};

/**
 * 按项目获取供应商（运费结算用）
 * GET /zhc/supplier/listYfSupplier?projectId=xxx
 */
export const listYfSupplier = async (projectId: string) => {
  const res = await axiosInstance.get<ApiResponse<Supplier[]>>(
    "/zhc/supplier/listYfSupplier",
    { params: { projectId } },
  );
  return res.data;
};
