import axiosInstance from "./axiosInstance";

export const downloadFile = async (filename: string) => {
  const res = await axiosInstance.get(
    `/zhc/common/download?fileName=${filename}&delete=true`
  );

  return res.data;
};

export const downloadUploadFile = async (url: string) => {
  const res = await axiosInstance.get(
    `/zhc/common/download/resource?resource=${url}`
  );

  return res.data;
};
