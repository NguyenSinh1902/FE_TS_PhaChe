import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, ActivityIndicator, Modal, RefreshControl } from 'react-native';
import styles from './RecipeConfig.styles';
import bepKhoApi from '../../api/bepKhoApi';
import Toast from '../../components/Toast';
import Header from '../../components/Header';

export default function RecipeConfig() {
  const [banThanhPhams, setBanThanhPhams] = useState([]);
  const [nguyenLieuThos, setNguyenLieuThos] = useState([]);
  const [selectedBTP, setSelectedBTP] = useState(null);
  const [recipeData, setRecipeData] = useState({ soLuongThuDuoc: '0', chiTiet: [] });
  const [loading, setLoading] = useState(true);

  const [newIngredientId, setNewIngredientId] = useState('');
  const [newHamLuong, setNewHamLuong] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [toastConfig, setToastConfig] = useState({ message: '', type: 'success' });
  const [isBtpModalVisible, setIsBtpModalVisible] = useState(false);
  const [newBtpForm, setNewBtpForm] = useState({ name: '', unit: 'ml' });
  const [isEditing, setIsEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resBTP = await bepKhoApi.getNguyenLieu('BAN_THANH_PHAM');
      if (resBTP && resBTP.success) setBanThanhPhams(resBTP.data);
      else if (Array.isArray(resBTP)) setBanThanhPhams(resBTP);
      else setBanThanhPhams([{ idNguyenLieu: 8, tenNguyenLieu: 'Cốt Trà Sữa Matcha' }, { idNguyenLieu: 9, tenNguyenLieu: 'Cốt Trà Sữa Ô Long' }]);

      const resTho = await bepKhoApi.getNguyenLieu('NGUYEN_LIEU_THO');
      if (resTho && resTho.success) setNguyenLieuThos(resTho.data);
      else if (Array.isArray(resTho)) setNguyenLieuThos(resTho);
      else setNguyenLieuThos([{ idNguyenLieu: 1, tenNguyenLieu: 'Trà Xanh Thái Nguyên (Thô)' }, { idNguyenLieu: 2, tenNguyenLieu: 'Trà Đen Đà Lạt' }]);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBTP = async (btp) => {
    setSelectedBTP(btp);
    setIsEditing(false);
    try {
      const res = await bepKhoApi.getRecipe(btp.idNguyenLieu);
      let data = res;
      if (res && res.data) data = res.data;

      if (Array.isArray(data) && data.length > 0) {
        setRecipeData({
          soLuongThuDuoc: data[0].soLuongThuDuoc ? data[0].soLuongThuDuoc.toString() : '2500',
          chiTiet: data.map(item => ({
            idRecipeChuyenDoi: item.idRecipeChuyenDoi,
            idNguyenLieuTho: item.idNguyenLieuTho,
            tenNguyenLieuTho: item.tenNguyenLieuTho,
            hamLuongCan: Number(item.hamLuongCan),
            tempHamLuong: item.hamLuongCan.toString()
          }))
        });
      } else {
        setRecipeData({ soLuongThuDuoc: '2500', chiTiet: [] });
      }
    } catch (e) {
      console.log(e);
      setRecipeData({ soLuongThuDuoc: '2500', chiTiet: [] });
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    if (selectedBTP) {
      await handleSelectBTP(selectedBTP);
    }
    setRefreshing(false);
  };

  const handleUpdateLine = async (item) => {
    if (!selectedBTP) return;
    setIsUpdating(true);
    try {
      const payload = {
        idBanThanhPham: selectedBTP.idNguyenLieu,
        idNguyenLieuTho: item.idNguyenLieuTho,
        hamLuongCan: Number(item.tempHamLuong),
        soLuongThuDuoc: Number(recipeData.soLuongThuDuoc)
      };
      await bepKhoApi.configRecipe(payload);
      setToastConfig({ message: 'Cập nhật thành công!', type: 'success' });
      setRecipeData(prev => ({
        ...prev,
        chiTiet: prev.chiTiet.map(line => line.idNguyenLieuTho === item.idNguyenLieuTho ? { ...line, hamLuongCan: Number(item.tempHamLuong) } : line)
      }));
    } catch (e) {
      setToastConfig({ message: 'Lỗi cập nhật!', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddNewLine = async () => {
    if (!selectedBTP || !newIngredientId || !newHamLuong) {
      setToastConfig({ message: 'Vui lòng chọn nguyên liệu và nhập hàm lượng!', type: 'error' });
      return;
    }
    setIsUpdating(true);
    try {
      const payload = {
        idBanThanhPham: selectedBTP.idNguyenLieu,
        idNguyenLieuTho: Number(newIngredientId),
        hamLuongCan: Number(newHamLuong),
        soLuongThuDuoc: Number(recipeData.soLuongThuDuoc)
      };
      await bepKhoApi.configRecipe(payload);
      setToastConfig({ message: 'Thêm mới thành công!', type: 'success' });
      setNewIngredientId('');
      setNewHamLuong('');
      handleSelectBTP(selectedBTP); // Tải lại để lấy ID mới

    } catch (e) {
      setToastConfig({ message: 'Lỗi thêm mới!', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteLine = async (item) => {
    if (!item.idRecipeChuyenDoi) return;
    setIsUpdating(true);
    try {
      await bepKhoApi.deleteRecipe(item.idRecipeChuyenDoi);
      setToastConfig({ message: 'Đã xóa nguyên liệu khỏi công thức!', type: 'success' });
      handleSelectBTP(selectedBTP); // Tải lại danh sách
    } catch (e) {
      setToastConfig({ message: 'Lỗi xóa công thức!', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCreateBTP = async () => {
    if (!newBtpForm.name || !newBtpForm.unit) {
      setToastConfig({ message: 'Vui lòng nhập tên và đơn vị tính!', type: 'error' });
      return;
    }
    setIsUpdating(true);
    try {
      const payload = {
        tenNguyenLieu: newBtpForm.name,
        soLuongTon: 0,
        donViTinh: newBtpForm.unit,
        loaiNguyenLieu: 'BAN_THANH_PHAM',
        giaNhapDonVi: 0
      };
      await bepKhoApi.nhapKho(payload);
      setToastConfig({ message: 'Tạo Bán Thành Phẩm thành công!', type: 'success' });
      setIsBtpModalVisible(false);
      setNewBtpForm({ name: '', unit: 'ml' });
      fetchData(); // reload left list
    } catch (e) {
      setToastConfig({ message: 'Lỗi tạo BTP mới!', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#10B981" /></View>;

  return (
    <View style={styles.container}>
      <Toast 
        message={toastConfig.message} 
        type={toastConfig.type} 
        onHide={() => setToastConfig({ message: '', type: 'success' })} 
      />
      <Header 
        title="Cấu Hình Công Thức (Recipe)"
        subtitle="Thiết lập 1 mẻ tốn bao nhiêu gram/ml nguyên liệu thô"
      />

      <View style={styles.mainLayout}>
        <View style={[styles.masterCol, { paddingBottom: 24 }]}>
          <Text style={styles.colTitle}>Bán Thành Phẩm</Text>
          <ScrollView 
            style={styles.btpList}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3B82F6" />}
          >
            {banThanhPhams.map(btp => (
              <TouchableOpacity
                key={btp.idNguyenLieu}
                style={[styles.btpItem, selectedBTP?.idNguyenLieu === btp.idNguyenLieu && styles.btpItemActive]}
                onPress={() => handleSelectBTP(btp)}
              >
                <Text style={[styles.btpName, selectedBTP?.idNguyenLieu === btp.idNguyenLieu && styles.btpNameActive]}>
                  {btp.tenNguyenLieu}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={{ paddingHorizontal: 16 }}>
            <TouchableOpacity 
              style={{ backgroundColor: '#2563EB', padding: 14, borderRadius: 12, marginTop: 12, alignItems: 'center', shadowColor: '#2563EB', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}
              onPress={() => setIsBtpModalVisible(true)}
            >
              <Text style={{ color: '#FFF', fontWeight: '800' }}>TẠO BTP MỚI</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.detailCol}>
          {selectedBTP ? (
            <ScrollView 
              contentContainerStyle={{ padding: 24 }}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3B82F6" />}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Text style={[styles.detailTitle, { marginBottom: 0 }]}>Chi Tiết Công Thức: {selectedBTP.tenNguyenLieu}</Text>
                {!isEditing ? (
                  <TouchableOpacity style={{ backgroundColor: '#2563EB', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 }} onPress={() => setIsEditing(true)}>
                    <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Chỉnh Sửa Công Thức</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={{ backgroundColor: '#2563EB', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 }} onPress={() => setIsEditing(false)}>
                    <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Hoàn Tất</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.sectionA}>
                <Text style={styles.sectionLabel}>Số lượng 1 mẻ nấu ra được (Dùng chung cho các nguyên liệu dưới)</Text>
                {isEditing ? (
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputPrefix}>Thể tích thu được:</Text>
                    <TextInput
                      style={styles.yieldInput}
                      keyboardType="numeric"
                      value={recipeData.soLuongThuDuoc}
                      onChangeText={t => setRecipeData(prev => ({ ...prev, soLuongThuDuoc: t }))}
                    />
                    <Text style={styles.inputSuffix}>ml / g</Text>
                  </View>
                ) : (
                  <View style={{ backgroundColor: '#F8FAFC', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', flexDirection: 'row', alignItems: 'center', width: 350 }}>
                    <Text style={{ fontSize: 16, color: '#475569', marginRight: 12, fontWeight: '600' }}>Thể tích thu được:</Text>
                    <Text style={{ fontSize: 24, fontWeight: '900', color: '#2563EB' }}>{recipeData.soLuongThuDuoc} <Text style={{ fontSize: 16, fontWeight: '600', color: '#64748B' }}>ml / g</Text></Text>
                  </View>
                )}
              </View>

              <View style={styles.sectionB}>
                <Text style={styles.sectionLabel}>Các Nguyên Liệu Thô Cần Dùng</Text>

                <View style={styles.tableHeader}>
                  <Text style={[styles.th, { flex: 2 }]}>Tên Nguyên Liệu</Text>
                  <Text style={[styles.th, { flex: 1 }]}>Hàm Lượng (g/ml)</Text>
                  {isEditing && <Text style={[styles.th, { flex: 1, textAlign: 'center' }]}>Thao Tác</Text>}
                </View>

                {recipeData.chiTiet.length === 0 && !isEditing ? (
                  <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                    <Text style={{ color: '#94A3B8', fontStyle: 'italic' }}>Chưa cấu hình nguyên liệu nào</Text>
                  </View>
                ) : (
                  recipeData.chiTiet.map((item, index) => (
                    <View key={item.idNguyenLieuTho || index} style={styles.tableRow}>
                      <Text style={[styles.td, { flex: 2, fontWeight: '600', color: '#1E293B', fontSize: 16 }]}>{item.tenNguyenLieuTho}</Text>
                      <View style={[styles.td, { flex: 1 }]}>
                        {isEditing ? (
                          <TextInput
                            style={styles.inlineInput}
                            keyboardType="numeric"
                            value={item.tempHamLuong}
                            onChangeText={t => {
                              setRecipeData(prev => ({
                                ...prev,
                                chiTiet: prev.chiTiet.map(x => x.idNguyenLieuTho === item.idNguyenLieuTho ? { ...x, tempHamLuong: t } : x)
                              }));
                            }}
                          />
                        ) : (
                          <Text style={{ fontSize: 18, fontWeight: '800', color: '#059669' }}>{item.hamLuongCan}</Text>
                        )}
                      </View>
                      {isEditing && (
                        <View style={[styles.td, { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 8 }]}>
                          <TouchableOpacity style={styles.updateBtn} onPress={() => handleUpdateLine(item)} disabled={isUpdating}>
                            <Text style={styles.btnTextWhite}>Cập Nhật</Text>
                          </TouchableOpacity>
                          <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteLine(item)}>
                            <Text style={styles.btnTextWhite}>Xóa</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  ))
                )}

                {isEditing && (
                  <View style={[styles.tableRow, styles.addRow]}>
                  <View style={[styles.td, { flex: 2 }]}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40 }}>
                      {nguyenLieuThos.map(nl => (
                        <TouchableOpacity
                          key={nl.idNguyenLieu}
                          style={[styles.nlChip, newIngredientId === nl.idNguyenLieu.toString() && styles.nlChipActive]}
                          onPress={() => setNewIngredientId(nl.idNguyenLieu.toString())}
                        >
                          <Text style={[styles.nlChipText, newIngredientId === nl.idNguyenLieu.toString() && styles.nlChipTextActive]}>{nl.tenNguyenLieu}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                  <View style={[styles.td, { flex: 1 }]}>
                    <TextInput
                      style={styles.inlineInput}
                      keyboardType="numeric"
                      placeholder="Nhập số..."
                      value={newHamLuong}
                      onChangeText={setNewHamLuong}
                    />
                  </View>
                  <View style={[styles.td, { flex: 1, alignItems: 'center' }]}>
                    <TouchableOpacity style={styles.addBtn} onPress={handleAddNewLine} disabled={isUpdating}>
                      <Text style={styles.btnTextWhite}>+ Thêm Vào</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                )}
              </View>

            </ScrollView>
          ) : (
            <View style={styles.center}>
              <Text style={styles.emptyText}>Vui lòng chọn 1 Bán Thành Phẩm ở cột trái để cấu hình.</Text>
            </View>
          )}
        </View>
      </View>

      <Modal visible={isBtpModalVisible} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: '#FFF', width: 400, borderRadius: 16, padding: 24 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20 }}>Tạo Bán Thành Phẩm Mới</Text>
            
            <View style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#475569', marginBottom: 8 }}>Tên Bán Thành Phẩm</Text>
              <TextInput 
                style={{ height: 45, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingHorizontal: 12 }} 
                placeholder="VD: Hồng Trà Sữa Đóng Chai"
                value={newBtpForm.name} 
                onChangeText={t => setNewBtpForm({...newBtpForm, name: t})} 
              />
            </View>

            <View style={{ marginBottom: 24 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#475569', marginBottom: 8 }}>Đơn Vị Tính</Text>
              <TextInput 
                style={{ height: 45, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingHorizontal: 12 }} 
                placeholder="VD: ml, g"
                value={newBtpForm.unit} 
                onChangeText={t => setNewBtpForm({...newBtpForm, unit: t})} 
              />
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
              <TouchableOpacity 
                style={{ paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8, backgroundColor: '#E2E8F0' }} 
                onPress={() => setIsBtpModalVisible(false)}
                disabled={isUpdating}
              >
                <Text style={{ color: '#475569', fontWeight: '700' }}>Hủy Bỏ</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={{ paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8, backgroundColor: '#2563EB' }} 
                onPress={handleCreateBTP}
                disabled={isUpdating}
              >
                {isUpdating ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={{ color: '#FFF', fontWeight: '700' }}>Tạo Mới</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
