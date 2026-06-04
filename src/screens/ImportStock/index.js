import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import styles from './ImportStock.styles';
import bepKhoApi from '../../api/bepKhoApi';
import Toast from '../../components/Toast';

export default function ImportStock({ onComplete }) {
  const [formData, setFormData] = useState({
    tenNguyenLieu: '',
    soLuongTon: '',
    donViTinh: '',
    loaiNguyenLieu: 'NGUYEN_LIEU_THO',
    giaNhapDonVi: ''
  });
  const [loading, setLoading] = useState(false);
  const [toastConfig, setToastConfig] = useState({ message: '', type: 'success' });

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleImport = async () => {
    if (!formData.tenNguyenLieu || !formData.soLuongTon || !formData.donViTinh || !formData.giaNhapDonVi) {
      setToastConfig({ message: 'Vui lòng nhập đầy đủ thông tin!', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        tenNguyenLieu: formData.tenNguyenLieu,
        soLuongTon: Number(formData.soLuongTon),
        donViTinh: formData.donViTinh,
        loaiNguyenLieu: formData.loaiNguyenLieu,
        giaNhapDonVi: Number(formData.giaNhapDonVi)
      };

      const res = await bepKhoApi.nhapKho(payload);
      
      // Axios response logic (có thể trả về data trực tiếp hoặc qua success)
      if (res && res.success !== false) {
        setToastConfig({ message: `Nhập kho thành công ${formData.tenNguyenLieu}!`, type: 'success' });
        setTimeout(() => {
          if(onComplete) onComplete();
        }, 800);
      } else {
        setToastConfig({ message: res.message || 'Có lỗi xảy ra', type: 'error' });
      }
    } catch (error) {
      setToastConfig({ message: error.message || 'Lỗi kết nối máy chủ', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ width: '100%' }}>
      <Toast 
        message={toastConfig.message} 
        type={toastConfig.type} 
        onHide={() => setToastConfig({ message: '', type: 'success' })} 
      />
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tên Nguyên Liệu</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="VD: Sữa tươi Vinamilk"
                placeholderTextColor="#94A3B8"
                value={formData.tenNguyenLieu}
                onChangeText={(val) => handleChange('tenNguyenLieu', val)}
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Số Lượng</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="VD: 10000"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={formData.soLuongTon}
                  onChangeText={(val) => handleChange('soLuongTon', val)}
                  editable={!loading}
                />
              </View>
            </View>

            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>Đơn Vị Tính</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="VD: ml, g, cái"
                  placeholderTextColor="#94A3B8"
                  value={formData.donViTinh}
                  onChangeText={(val) => handleChange('donViTinh', val)}
                  editable={!loading}
                />
              </View>
            </View>
          </View>

          <View style={styles.row}>
             <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Loại Nguyên Liệu</Text>
                <View style={styles.radioGroup}>
                    <TouchableOpacity 
                        style={[styles.radioOption, formData.loaiNguyenLieu === 'NGUYEN_LIEU_THO' && styles.radioActive]}
                        onPress={() => handleChange('loaiNguyenLieu', 'NGUYEN_LIEU_THO')}
                    >
                        <Text style={[styles.radioText, formData.loaiNguyenLieu === 'NGUYEN_LIEU_THO' && styles.radioTextActive]}>Thô</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.radioOption, formData.loaiNguyenLieu === 'TOPPING_AN_LIEN' && styles.radioActive]}
                        onPress={() => handleChange('loaiNguyenLieu', 'TOPPING_AN_LIEN')}
                    >
                        <Text style={[styles.radioText, formData.loaiNguyenLieu === 'TOPPING_AN_LIEN' && styles.radioTextActive]}>Ăn Liền</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>Giá Nhập Đơn Vị (VNĐ)</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="VD: 150"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={formData.giaNhapDonVi}
                  onChangeText={(val) => handleChange('giaNhapDonVi', val)}
                  editable={!loading}
                />
              </View>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.submitBtnWrapper} 
            activeOpacity={0.8}
            onPress={handleImport}
            disabled={loading}
          >
            <LinearGradient colors={['#2563EB', '#1D4ED8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.submitBtnInner}>
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitBtnText}>Xác Nhận Nhập Kho</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
    </View>
  );
}
