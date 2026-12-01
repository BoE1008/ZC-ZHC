import { PaymentOthersType } from "@/types";
import axiosInstance from "./axiosInstance";

export const getPaymentList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  supplierId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  yfDate?: string,
  updateTimeSort?: string,
) => {
  const res = await axiosInstance.get(`/zhc/payment/list`, {
    params: {
      pageNo,
      pageSize,
      projectNum,
      projectName,
      supplierId,
      state,
      userId,
      yfDate,
      updateTimeSort,
    },
  });
  return res.data;
};

export const getPaymentFHList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  supplierId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  yfDate?: string,
  updateTimeSort?: string,
) => {
  const res = await axiosInstance.get(`/zhc/payment/fh/list`, {
    params: {
      pageNo,
      pageSize,
      projectNum,
      projectName,
      supplierId,
      state,
      userId,
      yfDate,
      updateTimeSort,
    },
  });
  return res.data;
};

export const addPayment = async (info) => {
  const res = await axiosInstance.post("/zhc/payment/add", info, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};

export const addAndSubmitPayment = async (info) => {
  const res = await axiosInstance.post("/zhc/payment/addSubmit", info, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};

export const updatePayment = async (id: string, info) => {
  const res = await axiosInstance.post(`/zhc/payment/update`, {
    id,
    ...info,
  });

  return res.data;
};

export const getPaymentYWList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  supplierId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  yfDate?: string,
  updateTimeSort?: string,
) => {
  const res = await axiosInstance.get(`/zhc/payment/yw/list`, {
    params: {
      pageNo,
      pageSize,
      projectName,
      supplierId,
      state,
      userId,
      projectNum,
      yfDate,
      updateTimeSort,
    },
  });
  return res.data;
};

export const getPaymentCWList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  supplierId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  moneyType?: string,
  yfDate?: string,
  updateTimeSort?: string,
) => {
  const res = await axiosInstance.get(`/zhc/payment/cw/list`, {
    params: {
      pageNo,
      pageSize,
      projectName,
      supplierId,
      state,
      userId,
      projectNum,
      moneyType,
      yfDate,
      updateTimeSort,
    },
  });
  return res.data;
};

export const getPaymentLDList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  supplierId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  yfDate?: string,
  updateTimeSort?: string,
) => {
  const res = await axiosInstance.get(`/zhc/payment/ld/list`, {
    params: {
      pageNo,
      pageSize,
      projectName,
      supplierId,
      state,
      userId,
      projectNum,
      yfDate,
      updateTimeSort,
    },
  });
  return res.data;
};

export const submitToFH = async (paymentId: string) => {
  const res = await axiosInstance.post(`/zhc/payment/submitFH`, {
    paymentId,
  });

  return res.data;
};

export const submitToYW = async (paymentId: string, remark: string) => {
  const res = await axiosInstance.post(`/zhc/payment/submitYW`, {
    paymentId,
    remark,
  });

  return res.data;
};

export const submitToLD = async (paymentId: string, remark: string) => {
  const res = await axiosInstance.post(`/zhc/payment/submitLeader`, {
    paymentId,
    remark,
  });

  return res.data;
};

export const submitLDToCW = async (paymentId: string, remark: string) => {
  const res = await axiosInstance.post(`/zhc/payment/submitLDToCW`, {
    paymentId,
    remark,
  });

  return res.data;
};

export const submitYWToCW = async (paymentId: string, remark: string) => {
  const res = await axiosInstance.post(`/zhc/payment/submitYWToCW`, {
    paymentId,
    remark,
  });

  return res.data;
};

export const approveOne = async (paymentId: string, remark: string) => {
  const res = await axiosInstance.post(`/zhc/payment/approve`, {
    paymentId,
    remark,
  });

  return res.data;
};

export const rejectOne = async (
  paymentId: string,
  remark: string,
  approveState,
) => {
  const res = await axiosInstance.post(`/zhc/payment/reject`, {
    paymentId,
    remark,
    approveState,
  });

  return res.data;
};

export const deleteOne = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/payment/del`, {
    params: {
      id,
    },
  });
  return res.data;
};

export const logsOne = async (paymentId: string) => {
  const res = await axiosInstance.get(
    `/zhc/payment/log/list?paymentId=${paymentId}`,
  );
  return res.data;
};

export const getPaymentDetailById = async (id: string) => {
  const res = await axiosInstance.get("/zhc/payment/detail", { params: { id } });

  return res.data;
};

export const getFilesById = async (id: string) => {
  const res = await axiosInstance.get("/zhc/payment/file/list", {
    params: { id },
  });

  return res.data;
};

export const updateFileById = async (info) => {
  const res = await axiosInstance.post(`/zhc/payment/file/update`, info);

  return res.data;
};

export const deleteFileById = async (id: string) => {
  const formData = new FormData();
  formData.append("id", id);
  const res = await axiosInstance.post(`/zhc/payment/file/del`, formData);

  return res.data;
};

export const withDrawPayment = async (paymentId: string) => {
  const res = await axiosInstance.post("/zhc/payment/withdraw", {
    paymentId,
  });
  return res.data;
};

export const getPaymentOthersList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  supplierId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  yfDate?: string,
  updateTimeSort?: string,
) => {
  const res = await axiosInstance.get(`/zhc/payment/list/others`, {
    params: {
      pageNo,
      pageSize,
      projectNum,
      projectName,
      supplierId,
      state,
      userId,
      yfDate,
      updateTimeSort,
    },
  });
  return res.data;
};

export const submitOthers = async (
  paymentId: string,
  paymentType: PaymentOthersType,
) => {
  const res = await axiosInstance.post(`/zhc/payment/others/submit`, {
    paymentId,
    paymentType,
  });

  return res.data;
};
