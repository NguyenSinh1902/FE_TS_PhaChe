import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Modal } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Package, X } from 'lucide-react-native';
import styles from './Inventory.styles';
import bepKhoApi from '../../api/bepKhoApi';
import Toast from '../../components/Toast';
import Header from '../../components/Header';

const SEMI_PRODUCTS = [
  { id: 9, name: 'Cốt Trà Sữa Ô Long', unit: 'ml', icon: '🍵' },
  { id: 8, name: 'Cốt Trà Sữa Matcha', unit: 'ml', icon: '🍃' },
  { id: 10, name: 'Trân Châu Đen Đã Luộc', unit: 'g', icon: '🧋' },
];

export default function Inventory() {
  const [soLuong, setSoLuong] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastConfig, setToastConfig] = useState({ message: '', type: 'success' });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [infoResult, setInfoResult] = useState(null);
  const [infoLoading, setInfoLoading] = useState(false);

  const closeModal = () => {
    if (!loading) {
      setSelectedProduct(null);
      setSoLuong('');
      setInfoResult(null);
    }
  };

  const handleNauMeMoi = async () => {
    if (!soLuong || isNaN(soLuong) || Number(soLuong) <= 0) {
      setToastConfig({ message: `Vui lòng nhập số lượng hợp lệ (${selectedProduct?.unit})`, type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const data = {
        idBanThanhPham: selectedProduct.id,
        soLuongSanXuat: Number(soLuong)
      };

      const res = await bepKhoApi.cheBien(data);
      
      // APIs might return success implicitly via 2xx status, but missing res.success property
      if (res && res.success === false) {
        setToastConfig({ message: res.message || 'Có lỗi xảy ra', type: 'error' });
      } else {
        const msg = typeof res === 'string' ? res : (res?.message || `Đã nấu thành công ${soLuong} ${selectedProduct.unit}!`);
        setToastConfig({ message: msg, type: 'success' });
        closeModal();
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message || 'Lỗi kết nối máy chủ';
      setToastConfig({ message: errMsg, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleViewRecipe = async () => {
    setInfoLoading(true);
    try {
      const res = await bepKhoApi.getRecipe(selectedProduct.id);
      let data = res.data || res;
      if (res && res.success) data = res.data;

      if (Array.isArray(data) && data.length > 0) {
        const soLuongThuDuoc = data[0].soLuongThuDuoc || 1;
        const items = data.map(item => `• ${item.tenNguyenLieuTho}: ${item.hamLuongCan}`);
        setInfoResult({ title: `Công thức 1 mẻ (${soLuongThuDuoc} ${selectedProduct.unit}):`, items, type: 'recipe' });
      } else {
        setInfoResult({ title: 'Chưa cấu hình công thức cho món này.', items: [], type: 'error' });
      }
    } catch (e) {
      setInfoResult({ title: 'Không thể lấy công thức từ máy chủ.', items: [], type: 'error' });
    } finally {
      setInfoLoading(false);
    }
  };

  const handleCheckIngredients = async () => {
    if (!soLuong || isNaN(soLuong) || Number(soLuong) <= 0) {
      setInfoResult({ title: 'Vui lòng nhập số lượng hợp lệ trước khi kiểm tra.', items: [], type: 'error' });
      return;
    }
    setInfoLoading(true);
    try {
      const res = await bepKhoApi.getRecipe(selectedProduct.id);
      let data = res.data || res;
      if (res && res.success) data = res.data;

      if (Array.isArray(data) && data.length > 0) {
        const soLuongThuDuoc = data[0].soLuongThuDuoc || 1;
        const heSo = Number(soLuong) / soLuongThuDuoc;
        
        const items = data.map(item => {
          const needed = (Number(item.hamLuongCan) * heSo).toFixed(2);
          const formattedNeeded = needed.endsWith('.00') ? needed.slice(0, -3) : needed;
          return `• ${item.tenNguyenLieuTho}: ${formattedNeeded}`;
        });
        
        setInfoResult({ title: `Để nấu ${soLuong} ${selectedProduct.unit} cần:`, items, type: 'check' });
      } else {
        setInfoResult({ title: 'Chưa cấu hình công thức cho món này.', items: [], type: 'error' });
      }
    } catch (e) {
      setInfoResult({ title: 'Không thể kiểm tra nguyên liệu.', items: [], type: 'error' });
    } finally {
      setInfoLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Toast 
        message={toastConfig.message} 
        type={toastConfig.type} 
        onHide={() => setToastConfig({ message: '', type: 'success' })} 
      />

      <Header 
        title="Nấu Mẻ / Sơ Chế"
        subtitle="Chọn bán thành phẩm cần chuẩn bị"
      />

      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <View style={styles.productsGrid}>
          {SEMI_PRODUCTS.map((product) => (
            <TouchableOpacity 
              key={product.id} 
              style={styles.productCard}
              onPress={() => setSelectedProduct(product)}
              activeOpacity={0.8}
            >
              <View style={styles.productIconWrapper}>
                <Text style={{ fontSize: 32 }}>{product.icon}</Text>
              </View>
              <Text style={styles.productCardTitle}>{product.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={!!selectedProduct}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
              <X size={24} color="#64748B" />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>NẤU {selectedProduct?.name?.toUpperCase()}</Text>
            <Text style={styles.modalSubtitle}>Nhập số lượng bạn muốn nấu:</Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="VD: 5000"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={soLuong}
                onChangeText={setSoLuong}
                editable={!loading}
                autoFocus
              />
              <Text style={styles.unitText}>{selectedProduct?.unit}</Text>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, gap: 12 }}>
              <TouchableOpacity onPress={handleCheckIngredients} disabled={infoLoading} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', alignItems: 'center' }}>
                <Text style={{ color: '#2563EB', fontWeight: '700', fontSize: 13 }}>Kiểm tra nguyên liệu</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleViewRecipe} disabled={infoLoading} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', alignItems: 'center' }}>
                <Text style={{ color: '#2563EB', fontWeight: '700', fontSize: 13 }}>Xem công thức</Text>
              </TouchableOpacity>
            </View>

            {infoLoading ? (
              <ActivityIndicator color="#2563EB" style={{ marginTop: 24 }} />
            ) : infoResult ? (
              <View style={{ marginTop: 20, backgroundColor: infoResult.type === 'error' ? '#FEF2F2' : '#F0FDF4', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: infoResult.type === 'error' ? '#FCA5A5' : '#86EFAC' }}>
                <Text style={{ color: infoResult.type === 'error' ? '#DC2626' : '#166534', fontWeight: '800', fontSize: 14, marginBottom: infoResult.items.length > 0 ? 8 : 0 }}>
                  {infoResult.title}
                </Text>
                {infoResult.items.map((str, idx) => (
                  <Text key={idx} style={{ color: '#15803D', fontSize: 14, marginTop: 4, fontWeight: '600' }}>{str}</Text>
                ))}
              </View>
            ) : null}

            <TouchableOpacity 
              style={styles.submitBtnWrapper} 
              activeOpacity={0.8}
              onPress={handleNauMeMoi}
              disabled={loading}
            >
              <LinearGradient colors={['#2563EB', '#1D4ED8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.submitBtnInner}>
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.submitBtnText}>BẮT ĐẦU NẤU</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
