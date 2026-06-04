import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, Modal, TextInput, ActivityIndicator } from 'react-native';
import { X } from 'lucide-react-native';
import styles from './Stock.styles';
import bepKhoApi from '../../api/bepKhoApi';
import ImportStock from '../ImportStock';
import Toast from '../../components/Toast';
import Header from '../../components/Header';

export default function Stock() {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isImportModalVisible, setIsImportModalVisible] = useState(false);

  // Modal State cho Nghiệp vụ 1, 2, 3
  const [actionModal, setActionModal] = useState({ visible: false, type: null, item: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({});
  const [toastConfig, setToastConfig] = useState({ message: '', type: 'success' });

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const res = await bepKhoApi.getNguyenLieu();
      if (res && res.success) setStock(res.data);
      else if (res && Array.isArray(res)) setStock(res);
      else setStock([]);
    } catch (error) {
      console.log('Error fetching stock:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStock();
  };

  const openModal = (type, item) => {
    setActionModal({ visible: true, type, item });
    if (type === 'EDIT') {
      setFormData({
        tenNguyenLieu: item.tenNguyenLieu,
        donViTinh: item.donViTinh,
        loaiNguyenLieu: item.loaiNguyenLieu,
        giaNhapDonVi: item.giaNhapDonVi ? String(item.giaNhapDonVi) : '0'
      });
    } else if (type === 'ADD') {
      setFormData({ soLuongNhap: '' });
    } else if (type === 'DESTROY') {
      setFormData({ soLuongHuy: '', lyDo: '' });
    }
  };

  const closeModal = () => {
    setActionModal({ visible: false, type: null, item: null });
    setFormData({});
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const { type, item } = actionModal;
    
    try {
      if (type === 'EDIT') {
        const payload = {
          tenNguyenLieu: formData.tenNguyenLieu,
          donViTinh: formData.donViTinh,
          loaiNguyenLieu: formData.loaiNguyenLieu,
          giaNhapDonVi: Number(formData.giaNhapDonVi),
          soLuongTon: item.soLuongTon // Gửi kèm theo để pass validation của Backend
        };
        await bepKhoApi.updateNguyenLieu(item.idNguyenLieu, payload);
        setToastConfig({ message: 'Cập nhật thông tin thành công!', type: 'success' });
      } else if (type === 'ADD') {
        if (!formData.soLuongNhap || Number(formData.soLuongNhap) <= 0) {
          setToastConfig({ message: 'Số lượng nhập không hợp lệ!', type: 'error' });
          setIsSubmitting(false);
          return;
        }
        await bepKhoApi.nhapThemHang(item.idNguyenLieu, Number(formData.soLuongNhap));
        setToastConfig({ message: 'Nhập thêm hàng thành công!', type: 'success' });
      } else if (type === 'DESTROY') {
        if (!formData.soLuongHuy || Number(formData.soLuongHuy) <= 0) {
          setToastConfig({ message: 'Số lượng hủy không hợp lệ!', type: 'error' });
          setIsSubmitting(false);
          return;
        }
        const payload = {
          idNguyenLieu: item.idNguyenLieu,
          soLuongHuy: Number(formData.soLuongHuy),
          lyDo: formData.lyDo || ''
        };
        await bepKhoApi.xuatHuyKho(payload);
        setToastConfig({ message: 'Xuất hủy kho thành công!', type: 'success' });
      }
      closeModal();
      fetchStock();
    } catch (error) {
      setToastConfig({ message: error.message || 'Có lỗi xảy ra!', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderGroup = (title, items) => {
    return (
      <View style={{ marginBottom: 32 }}>
        <Text style={{ fontSize: 20, fontWeight: '900', color: '#1E3A8A', marginBottom: 16, marginLeft: 8 }}>{title}</Text>
        
        {(!items || items.length === 0) ? (
          <View style={{ paddingVertical: 24, alignItems: 'center' }}>
            <Text style={{ color: '#94A3B8', fontStyle: 'italic' }}>Chưa có dữ liệu cho nhóm này</Text>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
            {items.map((item, index) => {
              const isLowStock = item.soLuongTon < 1000 && item.donViTinh === 'ml';
              return (
                <View key={item.idNguyenLieu || index} style={styles.stockCard}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <Text style={styles.stockCardTitle} numberOfLines={2}>{item.tenNguyenLieu}</Text>
                    <TouchableOpacity onPress={() => openModal('EDIT', item)} style={{ padding: 4 }}>
                      <Text style={{ color: '#94A3B8', fontSize: 20, fontWeight: '900' }}>⋮</Text>
                    </TouchableOpacity>
                  </View>
                  
                  <View style={{ marginBottom: 20 }}>
                    <Text style={{ fontSize: 13, color: '#64748B', fontWeight: '700', marginBottom: 4 }}>Tồn Kho Hiện Tại</Text>
                    <Text style={[styles.stockCardQuantity, isLowStock && styles.textDanger]}>
                      {item.soLuongTon} <Text style={{ fontSize: 16, fontWeight: '600' }}>{item.donViTinh}</Text>
                    </Text>
                    <Text style={{ fontSize: 14, color: '#F97316', fontWeight: '700', marginTop: 8 }}>
                      💰 Nhập: {item.giaNhapDonVi ? item.giaNhapDonVi.toLocaleString('vi-VN') : '0'} đ / {item.donViTinh}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity style={[styles.actionBtn, styles.actionBtnAdd, { flex: 1, alignItems: 'center' }]} onPress={() => openModal('ADD', item)}>
                      <Text style={styles.actionBtnText}>NHẬP</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionBtn, styles.actionBtnDestroy, { flex: 1, alignItems: 'center' }]} onPress={() => openModal('DESTROY', item)}>
                      <Text style={styles.actionBtnText}>HỦY</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Toast 
        message={toastConfig.message} 
        type={toastConfig.type} 
        onHide={() => setToastConfig({ message: '', type: 'success' })} 
      />

      <Header 
        title="Quản Lý Tồn Kho"
        subtitle="Kiểm kê tồn kho, nhập hàng và xuất hủy nguyên liệu"
      />

      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 24 }}>
          <TouchableOpacity 
            style={{ backgroundColor: '#2563EB', paddingHorizontal: 20, paddingVertical: 14, borderRadius: 12, shadowColor: '#2563EB', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}
            onPress={() => setIsImportModalVisible(true)}
          >
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>KHAI BÁO NGUYÊN LIỆU MỚI</Text>
          </TouchableOpacity>
        </View>
        {renderGroup("📦 Nhóm Nguyên Liệu Thô (Mua từ NCC)", stock.filter(i => i.loaiNguyenLieu === 'NGUYEN_LIEU_THO'))}
        {renderGroup("🥫 Nhóm Topping Ăn Liền (Mua từ NCC)", stock.filter(i => i.loaiNguyenLieu === 'TOPPING_AN_LIEN'))}
        {renderGroup("🍵 Nhóm Bán Thành Phẩm (Tự nấu tại bếp)", stock.filter(i => i.loaiNguyenLieu === 'BAN_THANH_PHAM'))}
      </ScrollView>

      {/* Modal Nhập hàng mới hoàn toàn (ImportStock Component cũ) */}
      <Modal
        visible={isImportModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setIsImportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { width: 600 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Khai Báo Nguyên Liệu Mới</Text>
              <TouchableOpacity onPress={() => setIsImportModalVisible(false)}>
                <X size={24} color="#64748B" />
              </TouchableOpacity>
            </View>
            <ImportStock onComplete={() => { setIsImportModalVisible(false); fetchStock(); }} />
          </View>
        </View>
      </Modal>

      {/* Action Modal (Edit, Add, Destroy) */}
      <Modal visible={actionModal.visible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {actionModal.type === 'EDIT' ? 'Sửa Thông Tin Nguyên Liệu' : 
                 actionModal.type === 'ADD' ? 'Nhập Thêm Kho' : 'Lệnh Xuất Hủy Tồn Kho'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <X size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={{ marginBottom: 20, color: '#64748B' }}>
              Nguyên liệu: <Text style={{ fontWeight: 'bold', color: '#0F172A' }}>{actionModal.item?.tenNguyenLieu}</Text>{'\n'}
              Tồn kho hiện tại: <Text style={{ fontWeight: 'bold', color: '#10B981' }}>{actionModal.item?.soLuongTon} {actionModal.item?.donViTinh}</Text>
            </Text>

            {actionModal.type === 'EDIT' && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Tên Nguyên Liệu</Text>
                  <TextInput style={styles.input} value={formData.tenNguyenLieu} onChangeText={t => setFormData({...formData, tenNguyenLieu: t})} />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Đơn Vị Tính</Text>
                  <TextInput style={styles.input} value={formData.donViTinh} onChangeText={t => setFormData({...formData, donViTinh: t})} />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Loại Nguyên Liệu</Text>
                  <TextInput style={styles.input} value={formData.loaiNguyenLieu} onChangeText={t => setFormData({...formData, loaiNguyenLieu: t})} />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Giá Nhập (VNĐ)</Text>
                  <TextInput style={styles.input} keyboardType="numeric" value={formData.giaNhapDonVi} onChangeText={t => setFormData({...formData, giaNhapDonVi: t})} />
                </View>
              </>
            )}

            {actionModal.type === 'ADD' && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Số Lượng Mua Thêm ({actionModal.item?.donViTinh})</Text>
                <TextInput style={styles.input} keyboardType="numeric" placeholder="Ví dụ: 1000" value={formData.soLuongNhap} onChangeText={t => setFormData({...formData, soLuongNhap: t})} />
              </View>
            )}

            {actionModal.type === 'DESTROY' && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Số Lượng Hủy Bỏ ({actionModal.item?.donViTinh})</Text>
                  <TextInput style={styles.input} keyboardType="numeric" placeholder="Ví dụ: 500" value={formData.soLuongHuy} onChangeText={t => setFormData({...formData, soLuongHuy: t})} />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Lý Do Xuất Hủy</Text>
                  <TextInput style={[styles.input, styles.inputMulti]} multiline numberOfLines={3} placeholder="Ví dụ: Đổ vỡ, ôi thiu, hết hạn..." value={formData.lyDo} onChangeText={t => setFormData({...formData, lyDo: t})} />
                </View>
              </>
            )}

            <View style={styles.btnGroup}>
              <TouchableOpacity style={styles.cancelBtn} onPress={closeModal} disabled={isSubmitting}>
                <Text style={styles.cancelBtnText}>Hủy Bỏ</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={styles.submitBtnText}>Xác Nhận</Text>}
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

    </View>
  );
}
