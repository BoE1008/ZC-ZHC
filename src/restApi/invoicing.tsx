import axiosInstance from "./axiosInstance";

export const getinvoicingList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  customId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  // date?: string,
  updateTimeSort?: string,
) => {
  const res = await axiosInstance.get(`/zhc/invoicing/list`, {
    params: {
      pageNo,
      pageSize,
      projectNum,
      projectName,
      customId,
      state,
      userId,
      // createTime: date,
      updateTimeSort,
    },
  });
  return res.data;
};

export const getinvoicingFHList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  customId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  // date?: string,
  updateTimeSort?: string,
) => {
  const res = await axiosInstance.get(`/zhc/invoicing/fh/list`, {
    params: {
      pageNo,
      pageSize,
      projectNum,
      projectName,
      customId,
      state,
      userId,
      // createTime: date,
      updateTimeSort,
    },
  });
  return res.data;
};

export const addInvoicing = async (info) => {
  const res = await axiosInstance.post("/zhc/invoicing/add", info, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};

export const addAndSubmitInvoicing = async (info) => {
  const res = await axiosInstance.post("/zhc/invoicing/addSubmit", info, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};

export const updateInvoicing = async (id: string, info: Project) => {
  const res = await axiosInstance.post(`/zhc/invoicing/update`, {
    id,
    ...info,
  });

  return res.data;
};

export const getinvoicingYWList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  customId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  // date?: string,
  updateTimeSort?: string,
) => {
  const res = await axiosInstance.get(`/zhc/invoicing/yw/list`, {
    params: {
      pageNo,
      pageSize,
      projectName,
      customId,
      state,
      userId,
      projectNum,
      // createTime: date,
      updateTimeSort,
    },
  });
  return res.data;
};

export const getinvoicingCWList = async (
  pageNo: number,
  pageSize: number,
  projectName?: string,
  customId?: string,
  state?: string,
  userId?: string,
  projectNum?: string,
  // date?: string,
  updateTimeSort?: string,
  moneyType?: string,
) => {
  const res = await axiosInstance.get(`/zhc/invoicing/cw/list`, {
    params: {
      pageNo,
      pageSize,
      projectName,
      customId,
      state,
      userId,
      projectNum,
      // createTime: date,
      updateTimeSort,
      moneyType,
    },
  });
  return res.data;
};

export const submitToFH = async (invoicingId: string) => {
  const res = await axiosInstance.post(`/zhc/invoicing/submitFH`, {
    invoicingId,
  });

  return res.data;
};

export const submitToYw = async (invoicingId: string, remark: string) => {
  const res = await axiosInstance.post(`/zhc/invoicing/submitYW`, {
    invoicingId,
    remark,
  });

  return res.data;
};

export const submitToCw = async (invoicingId: string, remark: string) => {
  const res = await axiosInstance.post(`/zhc/invoicing/submitCW`, {
    invoicingId,
    remark,
  });

  return res.data;
};

export const approveOne = async (invoicingId: string, remark: string) => {
  const res = await axiosInstance.post(`/zhc/invoicing/approve`, {
    invoicingId,
    remark,
  });

  return res.data;
};

export const rejectOne = async (
  invoicingId: string,
  remark: string,
  approveState: string,
) => {
  const res = await axiosInstance.post(`/zhc/invoicing/reject`, {
    invoicingId,
    remark,
    approveState,
  });

  return res.data;
};

export const deleteOne = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/invoicing/del`, {
    params: {
      id,
    },
  });
  return res.data;
};

export const logsOne = async (invoicingId: string) => {
  const res = await axiosInstance.get(
    `/zhc/invoicing/log/list?invoicingId=${invoicingId}`,
  );
  return res.data;
};

export const getInvoicingDetailById = async (id: string) => {
  const res = await axiosInstance.get("/zhc/invoicing/detail", {
    params: { id },
  });

  return res.data;
};

export const getFilesById = async (id: string) => {
  const res = await axiosInstance.get("/zhc/invoicing/file/list", {
    params: { id },
  });

  return res.data;
};

export const updateFileById = async (info) => {
  const res = await axiosInstance.post(`/zhc/invoicing/file/update`, info, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};

export const deleteFileById = async (id: string) => {
  const formData = new FormData();
  formData.append("id", id);
  const res = await axiosInstance.post(`/zhc/invoicing/file/del`, formData);

  return res.data;
};

export const withDrawInvoicing = async (invoicingId: string) => {
  const res = await axiosInstance.post("/zhc/invoicing/withdraw", {
    invoicingId,
  });
  return res.data;
};
