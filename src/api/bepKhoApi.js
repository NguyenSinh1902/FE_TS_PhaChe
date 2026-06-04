import axiosClient from './axiosClient';

const bepKhoApi = {
  // Lấy danh sách nguyên liệu / bán thành phẩm (cần truyền loại vào, VD: BAN_THANH_PHAM)
  getNguyenLieu: (loai) => {
    return axiosClient.get(`/bep-kho/nguyen-lieu${loai ? `?loaiNguyenLieu=${loai}` : ''}`);
  },

  // Nhập kho nguyên liệu (Thêm mới nguyên liệu vào hệ thống)
  nhapKho: (data) => {
    return axiosClient.post('/bep-kho/nguyen-lieu', data);
  },

  // 1. Sửa thông tin cơ bản
  updateNguyenLieu: (id, data) => {
    return axiosClient.put(`/bep-kho/nguyen-lieu/${id}`, data);
  },

  // 2. Nhập thêm hàng (Cộng dồn)
  nhapThemHang: (id, soLuongNhap) => {
    return axiosClient.patch(`/bep-kho/nguyen-lieu/${id}/nhap-them`, { soLuongNhap });
  },

  // 3. Xuất hủy kho
  xuatHuyKho: (data) => {
    return axiosClient.post('/bep-kho/nguyen-lieu/xuat-huy', data);
  },

  // Chế biến (Nấu mẻ mới)
  cheBien: (data) => {
    return axiosClient.post('/bep-kho/che-bien', data);
  },

  // Cấu hình công thức
  configRecipe: (data) => {
    return axiosClient.post('/bep-kho/config/recipe-chuyen-doi', data);
  },

  // Lấy chi tiết công thức sơ chế của 1 bán thành phẩm
  getRecipe: (idBanThanhPham) => {
    return axiosClient.get(`/bep-kho/config/recipe-chuyen-doi/${idBanThanhPham}`);
  },

  // Cấu hình định lượng món ăn
  configDinhLuong: (data) => {
    return axiosClient.post('/bep-kho/config/dinh-luong-mon-an', data);
  },

  // Lấy định lượng tiêu hao của 1 ly nước (biến thể)
  getDinhLuong: (idBienThe) => {
    return axiosClient.get(`/bep-kho/config/dinh-luong-mon-an/${idBienThe}`);
  },

  // Lấy TOÀN BỘ cấu hình định lượng
  getAllDinhLuong: () => {
    return axiosClient.get('/bep-kho/config/dinh-luong-mon-an');
  },

  // Lấy tồn ly của sản phẩm
  getTonLy: (idSanPham) => {
    return axiosClient.get(`/bep-kho/san-pham/${idSanPham}/ton-ly`);
  },

  // Lấy TOÀN BỘ Sản Phẩm (Dùng để load danh sách bên trái)
  getAllSanPham: () => {
    return axiosClient.get('/san-pham');
  },

  // Xóa nguyên liệu khỏi công thức (Recipe)
  deleteRecipe: (idRecipeChuyenDoi) => {
    return axiosClient.delete(`/bep-kho/config/recipe-chuyen-doi/${idRecipeChuyenDoi}`);
  },

  // Xóa nguyên liệu khỏi định lượng món ăn
  deleteDinhLuong: (idDinhLuong) => {
    return axiosClient.delete(`/bep-kho/config/dinh-luong-mon-an/${idDinhLuong}`);
  },

  // Lấy đơn chi tiết đang chờ
  getDonChoPhaChe: () => {
    return Promise.resolve({
      success: true,
      data: [
        { idChiTiet: 1, tenSanPham: 'Trà Sữa Ô Long', tenKichCo: 'Size M', soLuong: 1, trangThai: 'CHO_PHA_CHE', thoiGian: '10:05' },
        { idChiTiet: 2, tenSanPham: 'Trà Sữa Lài', tenKichCo: 'Size L', soLuong: 2, trangThai: 'CHO_PHA_CHE', thoiGian: '10:08' },
        { idChiTiet: 3, tenSanPham: 'Hồng Trà Sữa', tenKichCo: 'Size M', soLuong: 1, trangThai: 'CHO_PHA_CHE', thoiGian: '10:10' },
      ]
    });
  },

  // Xác nhận xong món
  xacNhanXongMon: (idChiTiet) => {
    return axiosClient.patch(`/bep-kho/don-chi-tiet/${idChiTiet}/xong-mon`);
  },
};

export default bepKhoApi;
