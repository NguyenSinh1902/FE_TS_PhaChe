import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import styles from './Dashboard.styles';
import bepKhoApi from '../../api/bepKhoApi';
import invoiceApi from '../../api/invoiceApi';
import orderApi from '../../api/orderApi';
import { useRealtime } from '../../context/RealtimeContext';
import Header from '../../components/Header';
import { Bell } from 'lucide-react-native';

export default function Dashboard() {
  const { realtimeOrders } = useRealtime();
  const [loadingItems, setLoadingItems] = useState({});
  const [doneItems, setDoneItems] = useState({}); // To locally fade out done items before Firebase sync
  const [detailedOrders, setDetailedOrders] = useState({});
  const [expandedOrders, setExpandedOrders] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Lọc lấy ID những đơn có trạng thái DANG_PHA_CHE
  const activeOrderIds = Object.values(realtimeOrders || {})
    .filter(order => order.trangThai === 'DANG_PHA_CHE')
    .map(order => order.idHoaDon);

  React.useEffect(() => {
    const fetchMissingDetails = async () => {
      const missingIds = activeOrderIds.filter(id => !detailedOrders[id]);
      if (missingIds.length > 0) {
        try {
          const promises = missingIds.map(id => orderApi.getById(id));
          const responses = await Promise.all(promises);
          
          setDetailedOrders(prev => {
            const next = { ...prev };
            responses.forEach((res, index) => {
              const id = missingIds[index];
              next[id] = res.data || res;
            });
            return next;
          });
        } catch (error) {
          console.log('Error fetching missing order details:', error);
        }
      }
    };
    fetchMissingDetails();
  }, [JSON.stringify(activeOrderIds), refreshTrigger]);

  // Render orders by mapping active IDs to their full details
  const ordersToRender = activeOrderIds.map(id => detailedOrders[id] || (realtimeOrders && realtimeOrders[id])).filter(Boolean);

  const handleXongMon = async (idChiTiet, idHoaDon) => {
    try {
      setLoadingItems(prev => ({ ...prev, [idChiTiet]: true }));
      await bepKhoApi.xacNhanXongMon(idChiTiet);
      // Mark as done locally to provide instant feedback
      setDoneItems(prev => ({ ...prev, [idChiTiet]: true }));
    } catch (error) {
      console.log('Error xong mon:', error);
      alert('Lỗi: ' + (error.response?.data?.message || 'Không thể xác nhận xong món.'));
    } finally {
      setLoadingItems(prev => ({ ...prev, [idChiTiet]: false }));
    }
  };

  const handleBaoXongDon = async (idHoaDon) => {
    try {
      setLoadingItems(prev => ({ ...prev, [idHoaDon]: true }));
      await invoiceApi.updateStatus(idHoaDon, 'CHO_LAY_MON');
      // No need to locally remove, Firebase will update the list
    } catch (error) {
      console.log('Error update status:', error);
      alert('Lỗi: ' + (error.response?.data?.message || 'Không thể báo xong đơn.'));
    } finally {
      setLoadingItems(prev => ({ ...prev, [idHoaDon]: false }));
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setDetailedOrders({}); // Clear detailed cache to force re-fetch
    setRefreshTrigger(prev => prev + 1); // Force useEffect to run again
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <Header 
        title="Đơn Chờ Pha Chế"
        subtitle="Danh sách các đơn hàng cần chuẩn bị"
      />

      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3B82F6" />}
      >
        {ordersToRender.length === 0 ? (
          <Text style={{ textAlign: 'center', color: '#94A3B8', marginTop: 50, fontSize: 16 }}>Không có đơn hàng nào đang chờ pha chế</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {ordersToRender.map((order) => {
              const items = order.danhSachChiTiet || order.chiTietHoaDons || order.chiTietHoaDonList || order.chiTietList || order.items || [];
              const orderKeys = Object.keys(order).join(', ');
              
              // Format time if exists
              const timeString = order.thoiGianTao || order.ngayTao ? new Date(order.thoiGianTao || order.ngayTao).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) : '';

              return (
                <View key={order.idHoaDon} style={{ width: '48.5%', marginBottom: 24, backgroundColor: '#FFFFFF', borderRadius: 20, overflow: 'hidden', shadowColor: '#1D4ED8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 8, borderWidth: 1, borderColor: '#EFF6FF' }}>
                  <LinearGradient colors={['#DBEAFE', '#EFF6FF']} style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#BFDBFE', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 20, fontWeight: '900', color: '#1E3A8A' }}>Đơn #{order.idHoaDon}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, flexWrap: 'wrap' }}>
                        <View style={{ backgroundColor: '#2563EB', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginRight: 8 }}>
                          <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>
                            {order.loaiDonHang === 'TAI_BAN' ? `Tại Bàn${order.tenBan ? ` - ${order.tenBan}` : ''}` : 'Mang Về'}
                          </Text>
                        </View>
                        {timeString ? <Text style={{ fontSize: 13, color: '#3B82F6', fontWeight: '600', marginRight: 8 }}>🕒 {timeString}</Text> : null}
                        {order.tenKhachHang ? <Text style={{ fontSize: 13, color: '#1E40AF', fontWeight: '500' }}>👤 {order.tenKhachHang}</Text> : null}
                      </View>
                    </View>
                    <View style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: '#FDE68A' }}>
                      <Text style={{ color: '#D97706', fontWeight: '800', fontSize: 12 }}>Đang chờ</Text>
                    </View>
                  </LinearGradient>

                  <View style={{ padding: 16, minHeight: 120 }}>
                    {order.ghiChu ? (
                      <View style={{ backgroundColor: '#FEF2F2', padding: 12, borderRadius: 8, marginBottom: 16, borderWidth: 1, borderColor: '#FCA5A5' }}>
                        <Text style={{ color: '#991B1B', fontSize: 13, fontWeight: '600' }}>⚠️ Ghi chú: {order.ghiChu}</Text>
                      </View>
                    ) : null}

                    {items.length === 0 ? (
                      <View style={{ padding: 10 }}>
                        <Text style={{ color: '#EF4444', fontStyle: 'italic', fontSize: 13 }}>Không tìm thấy danh sách món. Dữ liệu gốc có các trường:</Text>
                        <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 4 }}>{orderKeys}</Text>
                      </View>
                    ) : null}

                    {items.slice(0, expandedOrders[order.idHoaDon] ? items.length : 2).map((item, index) => {
                      let details = item.tenKichCo || '';
                      try {
                        if (item.tuyChonJson) {
                          const opts = JSON.parse(item.tuyChonJson);
                          if (opts.da) details += ` • Đá: ${opts.da}`;
                          if (opts.duong) details += ` • Đường: ${opts.duong}`;
                          if (opts.luuY) details += ` • Lưu ý: ${opts.luuY}`;
                        }
                      } catch (e) {}

                      const toppingNames = (item.danhSachTopping || item.danhSachToppingList || []).map(t => typeof t === 'string' ? t : (t.tenTopping || t.tenSanPham)).filter(Boolean).join(', ');
                      const isDone = doneItems[item.idChiTiet];

                      return (
                        <View key={item.idChiTiet || index} style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 14, borderBottomWidth: (index === items.length - 1 && expandedOrders[order.idHoaDon]) || (index === 1 && !expandedOrders[order.idHoaDon]) ? 0 : 1, borderBottomColor: '#F1F5F9', opacity: isDone ? 0.5 : 1 }}>
                          <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginRight: 14, borderWidth: 1, borderColor: '#BFDBFE' }}>
                            <Text style={{ fontSize: 15, fontWeight: '900', color: '#1D4ED8' }}>x{item.soLuong || 1}</Text>
                          </View>
                          
                          <View style={{ flex: 1, paddingRight: 12 }}>
                            <Text style={{ fontSize: 16, fontWeight: '800', color: '#1E293B', textDecorationLine: isDone ? 'line-through' : 'none' }}>{item.tenSanPham || item.tenMon}</Text>
                            {details ? <Text style={{ fontSize: 13, color: '#64748B', marginTop: 4, fontWeight: '500' }}>{details}</Text> : null}
                            {toppingNames ? <Text style={{ fontSize: 13, color: '#059669', marginTop: 4, fontWeight: '600' }}>+ {toppingNames}</Text> : null}
                          </View>

                          <TouchableOpacity 
                            onPress={() => handleXongMon(item.idChiTiet, order.idHoaDon)}
                            disabled={loadingItems[item.idChiTiet] || isDone}
                            style={{ backgroundColor: isDone ? '#F1F5F9' : '#3B82F6', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, opacity: isDone ? 0.5 : 1, shadowColor: isDone ? 'transparent' : '#3B82F6', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.2, elevation: isDone ? 0 : 2 }}
                          >
                            <Text style={{ color: isDone ? '#94A3B8' : '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
                              {loadingItems[item.idChiTiet] ? '...' : (isDone ? 'Đã xong' : 'Xong')}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                    
                    {items.length > 2 && (
                      <TouchableOpacity 
                        onPress={() => setExpandedOrders(prev => ({...prev, [order.idHoaDon]: !prev[order.idHoaDon]}))}
                        style={{ paddingVertical: 12, alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, marginTop: 8 }}
                      >
                        <Text style={{ color: '#2563EB', fontWeight: '800', fontSize: 13 }}>
                          {expandedOrders[order.idHoaDon] ? 'Thu gọn ▲' : `Xem thêm ${items.length - 2} món ▼`}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={{ padding: 16, paddingTop: 0 }}>
                    <TouchableOpacity 
                      onPress={() => handleBaoXongDon(order.idHoaDon)}
                      disabled={loadingItems[order.idHoaDon]}
                      style={{ width: '100%' }}
                    >
                      <LinearGradient colors={['#2563EB', '#1D4ED8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 16, borderRadius: 16, alignItems: 'center', shadowColor: '#1D4ED8', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, elevation: 4 }}>
                        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900', letterSpacing: 0.5 }}>
                          {loadingItems[order.idHoaDon] ? 'ĐANG XỬ LÝ...' : 'BÁO XONG TOÀN ĐƠN'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
