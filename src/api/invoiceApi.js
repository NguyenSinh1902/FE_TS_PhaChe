import axiosClient from './axiosClient';

const invoiceApi = {
  updateStatus: (id, trangThai) => {
    return axiosClient.patch(`/hoa-don/${id}/trang-thai?trangThai=${trangThai}`);
  },
};

export default invoiceApi;
