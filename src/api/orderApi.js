import axiosClient from './axiosClient';

const orderApi = {
  getAll: () => axiosClient.get('/hoa-don'),
  getById: (id) => axiosClient.get(`/hoa-don/${id}`),
};

export default orderApi;
