import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, ActivityIndicator, RefreshControl } from 'react-native';
import styles from './PortionConfig.styles';
import bepKhoApi from '../../api/bepKhoApi';
import Toast from '../../components/Toast';
import Header from '../../components/Header';

const BienTheCard = ({ bienThe, isTopping, banThanhPhams, onUpdate, onAdd, onDelete, isUpdating, isEditing }) => {
  const [newId, setNewId] = useState('');
  const [newTieuHao, setNewTieuHao] = useState('');
  const [tempValues, setTempValues] = useState({});

  useEffect(() => {
    const initTemp = {};
    bienThe.dinhLuongs.forEach(dl => {
      initTemp[dl.idNguyenLieu] = dl.soLuongTieuHao;
    });
    setTempValues(initTemp);
  }, [bienThe]);

  const handleSave = (dl) => {
    const val = tempValues[dl.idNguyenLieu];
    if (!val) return alert('Vui lòng nhập định lượng');
    onUpdate(bienThe.idBienThe, dl.idNguyenLieu, val);
  };

  const handleAdd = () => {
    if (!newId || !newTieuHao) return alert('Vui lòng chọn nguyên liệu và nhập tiêu hao!');
    onAdd(bienThe.idBienThe, newId, newTieuHao, () => {
      setNewId('');
      setNewTieuHao('');
    });
  };

  const handleDelete = (dl) => {
    if (!dl.idDinhLuong) return;
    onDelete(dl.idDinhLuong);
  };

  return (
    <View style={styles.bienTheCard}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Text style={[styles.bienTheTitle, { marginBottom: 0 }]}>{bienThe.tenKichCo}</Text>
        {bienThe.soLyConLai !== undefined && (
          <View style={{ backgroundColor: '#DBEAFE', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 }}>
            <Text style={{ color: '#1E3A8A', fontWeight: '700', fontSize: 14 }}>Có thể pha: {bienThe.soLyConLai} {isTopping ? 'phần' : 'ly'}</Text>
          </View>
        )}
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.th, { flex: 2 }]}>Tên Nguyên Liệu</Text>
        <Text style={[styles.th, { flex: 1 }]}>Tiêu hao (g/ml)</Text>
        {isEditing && <Text style={[styles.th, { flex: 1, textAlign: 'center' }]}>Thao Tác</Text>}
      </View>

      {bienThe.dinhLuongs.length === 0 && !isEditing ? (
          <View style={{ paddingVertical: 12 }}><Text style={{ color: '#94A3B8', fontStyle: 'italic' }}>Chưa có nguyên liệu nào.</Text></View>
      ) : bienThe.dinhLuongs.length === 0 && isEditing ? (
          <View style={{ paddingVertical: 12 }}><Text style={{ color: '#94A3B8' }}>Chưa có nguyên liệu nào.</Text></View>
      ) : bienThe.dinhLuongs.map((dl, index) => (
        <View key={dl.idNguyenLieu || index} style={styles.tableRow}>
          <Text style={[styles.td, { flex: 2, fontWeight: '600', color: '#1E293B', fontSize: 16 }]}>{dl.tenNguyenLieu}</Text>
          <View style={[styles.td, { flex: 1 }]}>
            {isEditing ? (
              <TextInput
                style={styles.inlineInput}
                keyboardType="numeric"
                value={tempValues[dl.idNguyenLieu] !== undefined ? String(tempValues[dl.idNguyenLieu]) : ''}
                onChangeText={t => setTempValues(prev => ({ ...prev, [dl.idNguyenLieu]: t }))}
              />
            ) : (
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#059669' }}>{dl.soLuongTieuHao}</Text>
            )}
          </View>
          {isEditing && (
            <View style={[styles.td, { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 8 }]}>
              <TouchableOpacity style={styles.updateBtn} onPress={() => handleSave(dl)} disabled={isUpdating}>
                <Text style={styles.btnTextWhite}>Cập Nhật</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(dl)}>
                <Text style={styles.btnTextWhite}>Xóa</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}

      {isEditing && (
        <View style={[styles.tableRow, styles.addRow]}>
          <View style={[styles.td, { flex: 2 }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40 }}>
            {banThanhPhams.map(nl => (
              <TouchableOpacity
                key={nl.idNguyenLieu}
                style={[styles.nlChip, newId === nl.idNguyenLieu.toString() && styles.nlChipActive]}
                onPress={() => setNewId(nl.idNguyenLieu.toString())}
              >
                <Text style={[styles.nlChipText, newId === nl.idNguyenLieu.toString() && styles.nlChipTextActive]}>{nl.tenNguyenLieu}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={[styles.td, { flex: 1 }]}>
          <TextInput
            style={styles.inlineInput}
            keyboardType="numeric"
            placeholder="Số lượng..."
            value={newTieuHao}
            onChangeText={setNewTieuHao}
          />
        </View>
        <View style={[styles.td, { flex: 1, alignItems: 'center' }]}>
          <TouchableOpacity style={styles.addBtn} onPress={handleAdd} disabled={isUpdating}>
            <Text style={styles.btnTextWhite}>+ Thêm Vào Size</Text>
          </TouchableOpacity>
        </View>
      </View>
      )}
    </View>
  );
};

export default function PortionConfig() {
  const [monAns, setMonAns] = useState([]);
  const [banThanhPhams, setBanThanhPhams] = useState([]);
  const [selectedMonAn, setSelectedMonAn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [toastConfig, setToastConfig] = useState({ message: '', type: 'success' });
  const [tonLyData, setTonLyData] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // 1. Fetch ALL products from Master list (Quản lý / POS)
      const resSanPham = await bepKhoApi.getAllSanPham();
      let allProducts = [];
      if (resSanPham && resSanPham.success) allProducts = resSanPham.data;
      else if (Array.isArray(resSanPham)) allProducts = resSanPham;
      else if (resSanPham && resSanPham.data) allProducts = resSanPham.data;

      // 2. Fetch configured portions (dinh_luong_mon_an)
      const resDinhLuong = await bepKhoApi.getAllDinhLuong();
      let dlData = [];
      if (resDinhLuong && resDinhLuong.success) dlData = resDinhLuong.data;
      else if (Array.isArray(resDinhLuong)) dlData = resDinhLuong;
      else if (resDinhLuong && resDinhLuong.data) dlData = resDinhLuong.data;

      // 3. Map configs by idBienThe
      const configMap = {};
      dlData.forEach(item => {
        if (!configMap[item.idBienThe]) configMap[item.idBienThe] = [];
        if (item.idNguyenLieu) {
          configMap[item.idBienThe].push({
            idDinhLuong: item.idDinhLuong,
            idNguyenLieu: item.idNguyenLieu,
            tenNguyenLieu: item.tenNguyenLieu,
            soLuongTieuHao: item.soLuongTieuHao ? item.soLuongTieuHao.toString() : '0'
          });
        }
      });

      // 4. Construct monAns from allProducts (luôn show tất cả món có trên Menu)
      if (allProducts.length > 0) {
        const finalMonAns = allProducts.map(sp => ({
          idSanPham: sp.idSanPham || sp.tenSanPham,
          tenSanPham: sp.tenSanPham,
          laTopping: sp.laTopping,
          bienThes: (sp.danhSachBienThe || []).map(bt => ({
            idBienThe: bt.idBienThe,
            tenKichCo: bt.tenKichCo,
            dinhLuongs: configMap[bt.idBienThe] || []
          }))
        }));
        setMonAns(finalMonAns);

        // Giữ nguyên món đang được chọn nếu có
        setMonAns(prevList => {
          if (selectedMonAn) {
            const updatedSelection = finalMonAns.find(m => m.idSanPham === selectedMonAn.idSanPham);
            if (updatedSelection) setTimeout(() => setSelectedMonAn(updatedSelection), 0);
          }
          return finalMonAns;
        });
      } else {
        setMonAns([]);
      }

      const res = await bepKhoApi.getNguyenLieu();
      let allItems = [];
      if (res && res.success) allItems = res.data;
      else if (Array.isArray(res)) allItems = res;

      if (allItems.length > 0) {
        setBanThanhPhams(allItems);
      } else {
        setBanThanhPhams([{ idNguyenLieu: 8, tenNguyenLieu: 'Cốt Trà Sữa Matcha' }, { idNguyenLieu: 9, tenNguyenLieu: 'Cốt Trà Sữa Ô Long' }]);
      }

      // Nếu đang có selectedMonAn, cập nhật lại TonLy luôn
      setMonAns(prevList => {
        if (selectedMonAn) {
          const updatedSelection = prevList.find(m => m.idSanPham === selectedMonAn.idSanPham);
          if (updatedSelection) {
            setTonLyData(calculateTonLy(updatedSelection, allItems.length > 0 ? allItems : []));
          }
        }
        return prevList; // Final state update handled by previous logic, we just do side effect here
      });
      
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const calculateTonLy = (monAn, dsNguyenLieu) => {
    const newTonLyData = {};
    if (!monAn || !monAn.bienThes) return newTonLyData;
    
    monAn.bienThes.forEach(bt => {
      if (!bt.dinhLuongs || bt.dinhLuongs.length === 0) {
        newTonLyData[bt.idBienThe] = 0; // Chưa cấu hình
        return;
      }
      
      let minLy = Infinity;
      bt.dinhLuongs.forEach(dl => {
        const nl = dsNguyenLieu.find(n => n.idNguyenLieu === dl.idNguyenLieu);
        if (nl && dl.soLuongTieuHao > 0) {
          const ton = Number(nl.soLuongTon || 0);
          const tieuHao = Number(dl.soLuongTieuHao);
          const possible = Math.floor(ton / tieuHao);
          if (possible < minLy) minLy = possible;
        }
      });
      
      newTonLyData[bt.idBienThe] = minLy === Infinity ? 0 : minLy;
    });
    
    return newTonLyData;
  };

  const handleSelectMonAn = (monAn) => {
    setSelectedMonAn(monAn);
    setIsEditing(false);
    setTonLyData(calculateTonLy(monAn, banThanhPhams));
  };

  const handleUpdateLine = async (idBienThe, idNguyenLieu, value) => {
    setIsUpdating(true);
    try {
      const payload = {
        idBienThe: idBienThe,
        idNguyenLieu: idNguyenLieu,
        soLuongTieuHao: Number(value)
      };
      await bepKhoApi.configDinhLuong(payload);
      setToastConfig({ message: 'Cập nhật định lượng thành công!', type: 'success' });
      
      // Fetch everything to keep it in sync
      fetchData();
    } catch (e) {
      setToastConfig({ message: 'Lỗi cập nhật định lượng!', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddLine = async (idBienThe, idNguyenLieu, value, onSuccess) => {
    setIsUpdating(true);
    try {
      const payload = {
        idBienThe: idBienThe,
        idNguyenLieu: Number(idNguyenLieu),
        soLuongTieuHao: Number(value)
      };
      await bepKhoApi.configDinhLuong(payload);
      setToastConfig({ message: 'Thêm nguyên liệu vào Size thành công!', type: 'success' });
      onSuccess();
      
      fetchData();
    } catch (e) {
      setToastConfig({ message: 'Lỗi thêm mới!', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteLine = async (idDinhLuong) => {
    setIsUpdating(true);
    try {
      await bepKhoApi.deleteDinhLuong(idDinhLuong);
      setToastConfig({ message: 'Đã xóa định lượng thành công!', type: 'success' });
      fetchData();
    } catch (e) {
      setToastConfig({ message: 'Lỗi xóa định lượng!', type: 'error' });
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
        title="Cấu Hình Định Lượng Ly"
        subtitle="Gắn định lượng nguyên liệu (Trà, Cà phê, Topping) cho từng kích cỡ món"
      />

      <View style={styles.mainLayout}>
        <View style={styles.masterCol}>
          <Text style={styles.colTitle}>Danh Mục Sản Phẩm</Text>
          <ScrollView 
            style={styles.list}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3B82F6" />}
          >
            {monAns.map(mon => (
              <TouchableOpacity
                key={mon.idSanPham}
                style={[styles.item, selectedMonAn?.idSanPham === mon.idSanPham && styles.itemActive]}
                onPress={() => handleSelectMonAn(mon)}
              >
                <Text style={[styles.itemName, selectedMonAn?.idSanPham === mon.idSanPham && styles.itemNameActive]}>
                  {mon.tenSanPham}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.detailCol}>
          {selectedMonAn ? (
            <ScrollView 
              contentContainerStyle={{ padding: 24 }}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3B82F6" />}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Text style={[styles.detailTitle, { marginBottom: 0 }]}>Định lượng cho: {selectedMonAn.tenSanPham}</Text>
                {!isEditing ? (
                  <TouchableOpacity style={{ backgroundColor: '#2563EB', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 }} onPress={() => setIsEditing(true)}>
                    <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Chỉnh Sửa Định Lượng</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={{ backgroundColor: '#2563EB', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 }} onPress={() => setIsEditing(false)}>
                    <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Hoàn Tất</Text>
                  </TouchableOpacity>
                )}
              </View>

              {selectedMonAn.bienThes.map(bienThe => (
                <BienTheCard
                  key={bienThe.idBienThe}
                  bienThe={{ ...bienThe, soLyConLai: tonLyData[bienThe.idBienThe] }}
                  isTopping={selectedMonAn.laTopping}
                  banThanhPhams={banThanhPhams}
                  onUpdate={handleUpdateLine}
                  onAdd={handleAddLine}
                  onDelete={handleDeleteLine}
                  isUpdating={isUpdating}
                  isEditing={isEditing}
                />
              ))}
            </ScrollView>
          ) : (
            <View style={styles.center}>
              <Text style={styles.emptyText}>Chọn một sản phẩm để cấu hình kích cỡ.</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
