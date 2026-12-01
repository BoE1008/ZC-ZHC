import { Project } from "@/types";
import axios from "axios";
import axiosInstance from "./axiosInstance";

export const getProjectsSubmitList = async (
  pageNo: number,
  pageSize: number,
  name?: string,
  projectNum?: string,
  projectDateSort?: string,
  productId?: string,
  projectType?: string,
  projectBrand?: string,
  state?: string,
  customId?: string,
  date?: string,
  businessGroupId?: string,
  businessLineId?: string,
  projectYear?: string,
  trainNumName?: string,
  userId?: string,
) => {
  const res = await axiosInstance.get("/zhc/project/submit/list", {
    params: {
      pageNo,
      pageSize,
      name,
      projectNum,
      projectDateSort,
      productId,
      typeId: projectType,
      brandId: projectBrand,
      state,
      customId,
      projectDate: date,
      businessGroupId,
      businessLineId,
      projectYear,
      trainNumName,
      userId,
    },
  });

  return res.data;
};

export const getProjectsFHList = async (
  pageNo: number,
  pageSize: number,
  name?: string,
  projectNum?: string,
  projectDateSort?: string,
  productId?: string,
  projectType?: string,
  projectBrand?: string,
  state?: string,
  customId?: string,
  date?: string,
  businessGroupId?: string,
  businessLineId?: string,
  projectYear?: string,
  trainNumName?: string,
  userId?: string,
) => {
  const res = await axiosInstance.get("/zhc/project/fh/list", {
    params: {
      pageNo,
      pageSize,
      name,
      projectNum,
      projectDateSort,
      productId,
      typeId: projectType,
      brandId: projectBrand,
      state,
      customId,
      projectDate: date,
      businessGroupId,
      businessLineId,
      projectYear,
      trainNumName,
      userId,
    },
  });

  return res.data;
};

/**
 * 项目全量列表（用于下拉匹配 id -> name）
 * GET /zhc/project/submit/list
 */
export const getProjectList = async (
  pageNo: number = 1,
  pageSize: number = 1000,
) => {
  const res = await axiosInstance.get<{
    entity: { data: Project[]; total: number };
  }>("/zhc/project/submit/list", { params: { pageNo, pageSize } });
  return res.data;
};

export const getProjectsApproveList = async (
  pageNo: number,
  pageSize: number,
  name?: string,
  projectNum?: string,
  projectDateSort?: string,
  productId?: string,
  projectType?: string,
  projectBrand?: string,
  state?: string,
  customId?: string,
  date?: string,
  businessGroupId?: string,
  businessLineId?: string,
  projectYear?: string,
  trainNumName?: string,
  userId?: string,
) => {
  const res = await axiosInstance.get("/zhc/project/approve/list", {
    params: {
      pageNo,
      pageSize,
      name,
      projectNum,
      projectDateSort,
      productId,
      typeId: projectType,
      brandId: projectBrand,
      state,
      customId,
      projectDate: date,
      businessGroupId,
      businessLineId,
      projectYear,
      trainNumName,
      userId,
    },
  });

  return res.data;
};

export const getProjectsCWList = async (
  pageNo: number,
  pageSize: number,
  name?: string,
  projectNum?: string,
  projectDateSort?: string,
  productId?: string,
  projectType?: string,
  projectBrand?: string,
  state?: string,
  customId?: string,
  date?: string,
  businessGroupId?: string,
  businessLineId?: string,
  projectYear?: string,
  trainNumName?: string,
  userId?: string,
) => {
  const res = await axiosInstance.get("/zhc/project/cw/list", {
    params: {
      pageNo,
      pageSize,
      name,
      projectNum,
      projectDateSort,
      productId,
      typeId: projectType,
      brandId: projectBrand,
      state,
      customId,
      projectDate: date,
      businessGroupId,
      businessLineId,
      projectYear,
      trainNumName,
      userId,
    },
  });

  return res.data;
};

export const getProjectType = async () => {
  const res = await axiosInstance.get("/zhc/project/type/list");
  return res.data;
};

export const addProject = async (info: Project) => {
  const res = await axiosInstance.post("/zhc/project/add", {
    ...info,
  });

  return res.data;
};

export const updateProject = async (id: string, info: Project) => {
  const res = await axiosInstance.post(`/zhc/project/update`, {
    id,
    ...info,
  });

  return res.data;
};

export const deleteProject = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/project/del`, { params: { id } });
  return res.data;
};

export const getProjectYSList = async (
  projectId: string,
  pageNo: number,
  pageSize: number,
) => {
  const res = await axiosInstance.get(`/zhc/project/ys/list`, {
    params: {
      projectId,
      pageNo,
      pageSize,
    },
  });

  return res.data;
};

export const addProjectYS = async (info) => {
  const res = await axiosInstance.post(`/zhc/project/ys/add`, {
    ...info,
  });

  return res.data;
};

export const updateProjectYS = async (id: string, info) => {
  const res = await axiosInstance.post(`/zhc/project/ys/update`, {
    id,
    ...info,
  });

  return res.data;
};

export const addProjectYf = async (info) => {
  const res = await axiosInstance.post(`/zhc/project/yf/add`, {
    ...info,
  });

  return res.data;
};

export const updateProjectYf = async (id: string, info) => {
  const res = await axiosInstance.post(`/zhc/project/yf/update`, {
    id,
    ...info,
  });

  return res.data;
};

export const exportMyProject = async () => {
  const res = await axios.get(`/zhc/project/exportMy`);
  return res.data;
};

export const exportProject = async () => {
  const res = await axios.get(`/zhc/project/export`);
  return res.data;
};

export const submitOne = async (projectId: string) => {
  const res = await axiosInstance.post(`/zhc/project/submit`, {
    projectId,
  });

  return res.data;
};

export const FHOne = async (projectId: string, remark?: string) => {
  const res = await axiosInstance.post(`/zhc/project/fh`, {
    projectId,
    remark,
  });

  return res.data;
};

export const approveOne = async (projectId: string) => {
  const res = await axiosInstance.post(`/zhc/project/approve`, {
    projectId,
  });

  return res.data;
};

export const rejectOne = async (
  projectId: string,
  remark: string,
  rejectStatus?: string,
) => {
  const res = await axiosInstance.post(`/zhc/project/reject`, {
    projectId,
    remark,
    rejectStatus,
  });

  return res.data;
};

export const logsOne = async (projectYsfId: string) => {
  const res = await axiosInstance.get(
    `/zhc/project/log/list?projectYsfId=${projectYsfId}`,
  );

  return res.data;
};

export const getProjectDetailById = async (id: string) => {
  const res = await axiosInstance.get("/zhc/project/detail", { params: { id } });

  return res.data;
};

export const approveYSToYW = async (
  projectId: string,
  projectYsfId: string,
) => {
  const res = await axiosInstance.post(`/zhc/project/ys/fh`, {
    projectId,
    projectYsfId,
  });

  return res.data;
};

export const approveYS = async (projectId: string, projectYsfId: string) => {
  const res = await axiosInstance.post(`/zhc/project/ys/approve`, {
    projectId,
    projectYsfId,
  });

  return res.data;
};

export const rejectYS = async (
  projectId: string,
  projectYsfId: string,
  remark: string,
  rejectStatus: string,
) => {
  const res = await axiosInstance.post(`/zhc/project/ys/reject`, {
    projectId,
    projectYsfId,
    remark,
    rejectStatus,
  });

  return res.data;
};

export const submitYS = async (projectId: string, projectYsfId: string) => {
  const res = await axiosInstance.post(`/zhc/project/ys/submit`, {
    projectId,
    projectYsfId,
  });

  return res.data;
};

export const submitYF = async (projectId: string, projectYsfId: string) => {
  const res = await axiosInstance.post(`/zhc/project/yf/submit`, {
    projectId,
    projectYsfId,
  });

  return res.data;
};

export const approveYFToYW = async (
  projectId: string,
  projectYsfId: string,
) => {
  const res = await axiosInstance.post(`/zhc/project/yf/fh`, {
    projectId,
    projectYsfId,
  });

  return res.data;
};

export const approveYF = async (projectId: string, projectYsfId: string) => {
  const res = await axiosInstance.post(`/zhc/project/yf/approve`, {
    projectId,
    projectYsfId,
  });

  return res.data;
};

export const rejectYF = async (
  projectId: string,
  projectYsfId: string,
  remark: string,
  rejectStatus: string,
) => {
  const res = await axiosInstance.post(`/zhc/project/yf/reject`, {
    projectId,
    projectYsfId,
    remark,
    rejectStatus,
  });

  return res.data;
};

export const deleteYS = async (id: string, projectId: string) => {
  const res = await axiosInstance.get(`/zhc/project/ys/del`, {
    params: { id, projectId },
  });
  return res.data;
};

export const deleteYF = async (id: string, projectId: string) => {
  const res = await axiosInstance.get(`/zhc/project/yf/del`, {
    params: { id, projectId },
  });
  return res.data;
};

// /zhc/project/yf/status/change
export const updateYFThreeStatus = async (info) => {
  const res = await axiosInstance.post("/zhc/project/yf/status/change", info);

  return res.data;
};

export const updateYSThreeStatus = async (info) => {
  const res = await axiosInstance.post("/zhc/project/ys/status/change", info);
  return res.data;
};

export const getProjectCWStatic = async () => {
  const res = await axiosInstance.get("/zhc/reports/project/bar/income");
  return res.data;
};

export const withDrawYS = async (projectId: string, projectYsfId: string) => {
  const res = await axiosInstance.post("/zhc/project/ys/withdraw", {
    projectId,
    projectYsfId,
  });
  return res.data;
};

export const withDrawYF = async (projectId: string, projectYsfId: string) => {
  const res = await axiosInstance.post("/zhc/project/yf/withdraw", {
    projectId,
    projectYsfId,
  });
  return res.data;
};

export const getYSFByProjectId = async (projectId: string, type: string) => {
  const res = await axiosInstance.get("/zhc/project/ysf/tree", {
    params: {
      projectId,
      type,
    },
  });
  return res.data;
};

export const transProject = async (
  id: string,
  userId: string,
  moveReason: number,
) => {
  const res = await axiosInstance.post(`/zhc/project/move`, {
    id,
    userId,
    moveReason,
  });

  return res.data;
};

export const getAllProjectList = async (projectNum?: string) => {
  const res = await axiosInstance.get<{
    entity: { data: Project[]; total: number };
  }>("/zhc/project/list", { params: { projectNum } });
  return res.data;
};
