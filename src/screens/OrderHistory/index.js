import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TextInput, Pressable, Modal,
  ActivityIndicator, useWindowDimensions, StatusBar, RefreshControl
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import styles from './OrderHistory.styles';
import orderApi from '../../api/orderApi';
import { listenToFirebase } from '../../utils/firebaseListener';
import InvoiceHistoryModal from './components/InvoiceHistoryModal';

const OrderHistory = ({ onNavigate }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);

  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedTime, setSelectedTime] = useState('ALL');

  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  useEffect(() => {
    fetchOrders();

    const STATUS_RANK = {
      CHO_XAC_NHAN: 0, DANG_PHA_CHE: 1, CHO_LAY_MON: 2,
      DANG_PHUC_VU: 3, CHO_THANH_TOAN: 4, DA_THANH_TOAN: 5,
      HOAN_TAT: 6, DA_HUY: 6,
    };
    const shouldUpdate = (localStatus, fbStatus) => {
      const localRank = STATUS_RANK[localStatus] ?? -1;
      const fbRank = STATUS_RANK[fbStatus] ?? -1;
      return fbRank >= localRank;
    };

    const orderListener = listenToFirebase('orders', firebaseOrders => {
      if (!firebaseOrders || typeof firebaseOrders !== 'object') return;
      const orderUpdates = Object.values(firebaseOrders).filter(o => o !== null && o !== undefined && o.idHoaDon != null);

      setOrders(prevOrders => {
        if (prevOrders.length === 0) return prevOrders;
        const nextOrders = prevOrders.map(o => {
          const fbOrder = orderUpdates.find(u => u.idHoaDon == o.idHoaDon);
          if (fbOrder && shouldUpdate(o.trangThai, fbOrder.trangThai) &&
            (fbOrder.trangThai !== o.trangThai || fbOrder.tongThanhToan !== o.tongThanhToan)) {
            return { ...o, trangThai: fbOrder.trangThai, tongThanhToan: fbOrder.tongThanhToan };
          }
          return o;
        });

        const hasNewOrder = orderUpdates.some(fb => !prevOrders.some(o => o.idHoaDon == fb.idHoaDon));
        if (hasNewOrder) setTimeout(() => fetchOrders(), 2500);

        return nextOrders;
      });
    });

    return () => orderListener.stop();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await orderApi.getAll();
      const arr = Array.isArray(response) ? response : (response?.data || []);
      const sorted = arr.sort((a, b) => new Date(b.thoiGianTao) - new Date(a.thoiGianTao));
      setOrders(sorted);
    } catch (error) {
      console.error('Error fetching order history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'CHO_XAC_NHAN': return { bg: '#FEF3C7', color: '#B45309', label: 'Chờ xác nhận' };
      case 'DANG_PHA_CHE': return { bg: '#DBEAFE', color: '#1E40AF', label: 'Đang pha chế' };
      case 'CHO_LAY_MON': return { bg: '#CCFBF1', color: '#0F766E', label: 'Chờ lấy món' };
      case 'DANG_PHUC_VU': return { bg: '#DCFCE7', color: '#166534', label: 'Đang phục vụ' };
      case 'CHO_THANH_TOAN': return { bg: '#FFEDD5', color: '#9A3412', label: 'Chờ thanh toán' };
      case 'DA_THANH_TOAN': return { bg: '#F3E8FF', color: '#6B21A8', label: 'Đã thanh toán' };
      case 'HOAN_TAT': return { bg: '#D1FAE5', color: '#065F46', label: 'Hoàn tất' };
      case 'DA_HUY': return { bg: '#FEE2E2', color: '#991B1B', label: 'Đã hủy' };
      default: return { bg: '#F1F5F9', color: '#475569', label: status };
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      order.idHoaDon.toString().includes(searchQuery) ||
      (order.tenKhachHang && order.tenKhachHang.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = selectedStatus === 'ALL' || order.trangThai === selectedStatus;

    const orderDate = new Date(order.thoiGianTao);
    const today = new Date();
    const isToday = orderDate.getDate() === today.getDate() &&
      orderDate.getMonth() === today.getMonth() &&
      orderDate.getFullYear() === today.getFullYear();

    let matchesTime = true;
    if (selectedTime === 'TODAY') matchesTime = isToday;

    return matchesSearch && matchesStatus && matchesTime;
  });

  const renderOrderRow = ({ item }) => {
    const status = getStatusStyle(item.trangThai);
    const date = new Date(item.thoiGianTao);
    const timeStr = `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')} - ${date.getDate()}/${date.getMonth() + 1}`;

    return (
      <Pressable style={styles.orderRow}>
        <View style={{ width: 80 }}><Text style={[styles.cellText, styles.orderIdText]}>#{item.idHoaDon}</Text></View>
        <View style={{ width: 120 }}><Text style={styles.cellText}>{timeStr}</Text></View>
        <View style={{ flex: 1 }}><Text style={styles.cellText} numberOfLines={1}>{item.loaiDonHang === 'MANG_VE' ? 'Mang về' : 'Tại bàn'}</Text></View>
        <View style={{ flex: 1.5 }}><Text style={styles.cellText} numberOfLines={1}>{item.tenKhachHang || '---'}</Text></View>
        <View style={{ flex: 1.2 }}>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>
        <View style={{ width: 100, alignItems: 'flex-end' }}>
          <Text style={[styles.cellText, styles.priceText]}>{item.tongThanhToan?.toLocaleString()}đ</Text>
        </View>
        <View style={{ width: 50, alignItems: 'center' }}>
          <Pressable
            style={({ pressed }) => [{ width: 36, height: 36, borderRadius: 12, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#DBEAFE', opacity: pressed ? 0.6 : 1 }]}
            onPress={() => setSelectedInvoiceId(item.idHoaDon)}
          >
            <Text style={{ fontSize: 18, color: '#3B82F6', fontWeight: '900' }}>→</Text>
          </Pressable>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <View style={styles.mainContent}>
        <View style={styles.header}>
          <View style={styles.titleGroup}>
            <Text style={styles.title}>Lịch sử đơn hàng</Text>
            <Text style={styles.subtitle}>Quản lý và tra cứu thông tin hóa đơn</Text>
          </View>

          <View style={styles.headerActions}>
            <View style={styles.searchBox}>
              <Text>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm mã đơn, khách hàng..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <Pressable style={[styles.filterBtn, { width: 48, paddingHorizontal: 0, justifyContent: 'center' }]} onPress={() => setShowFilterModal(true)}>
              <View style={{ gap: 3, alignItems: 'center' }}>
                <View style={{ width: 16, height: 2, backgroundColor: '#475569', borderRadius: 1 }} />
                <View style={{ width: 10, height: 2, backgroundColor: '#475569', borderRadius: 1 }} />
                <View style={{ width: 4, height: 2, backgroundColor: '#475569', borderRadius: 1 }} />
              </View>
            </Pressable>
          </View>
        </View>

        <View style={styles.tableCard}>
          <View style={styles.tableHeaderRow}>
            <View style={{ width: 80 }}><Text style={styles.headerCell}>Mã đơn</Text></View>
            <View style={{ width: 120 }}><Text style={styles.headerCell}>Thời gian</Text></View>
            <View style={{ flex: 1 }}><Text style={styles.headerCell}>Loại đơn</Text></View>
            <View style={{ flex: 1.5 }}><Text style={styles.headerCell}>Khách hàng</Text></View>
            <View style={{ flex: 1.2 }}><Text style={styles.headerCell}>Trạng thái</Text></View>
            <View style={{ width: 100, alignItems: 'flex-end' }}><Text style={styles.headerCell}>Tổng tiền</Text></View>
            <View style={{ width: 50 }}><Text style={styles.headerCell}></Text></View>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="#3B82F6" style={{ marginTop: 100 }} />
          ) : (
            <FlatList
              data={filteredOrders}
              keyExtractor={item => item.idHoaDon.toString()}
              renderItem={renderOrderRow}
              showsVerticalScrollIndicator={false}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Text style={{ fontSize: 60 }}>📂</Text>
                  <Text style={styles.emptyTitle}>Không tìm thấy hóa đơn nào</Text>
                  <Text style={styles.emptySubtitle}>Thử thay đổi từ khóa tìm kiếm hoặc lọc lại</Text>
                </View>
              }
            />
          )}
        </View>
      </View>

      {/* Filter Modal */}
      <Modal visible={showFilterModal} transparent animationType="fade">
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }} onPress={() => setShowFilterModal(false)}>
          <Pressable style={{ width: 400, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5 }} onPress={e => e.stopPropagation()}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B', marginBottom: 20 }}>Lọc hóa đơn</Text>

            <Text style={{ fontSize: 14, fontWeight: '600', color: '#64748B', marginBottom: 10 }}>Thời gian</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
              {[{ key: 'ALL', label: 'Tất cả' }, { key: 'TODAY', label: 'Hôm nay' }].map(opt => (
                <Pressable
                  key={opt.key}
                  style={{ flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: selectedTime === opt.key ? '#3B82F6' : '#E2E8F0', backgroundColor: selectedTime === opt.key ? '#EFF6FF' : '#FFFFFF', alignItems: 'center' }}
                  onPress={() => setSelectedTime(opt.key)}
                >
                  <Text style={{ color: selectedTime === opt.key ? '#166534' : '#475569', fontWeight: '600' }}>{opt.label}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={{ fontSize: 14, fontWeight: '600', color: '#64748B', marginBottom: 10 }}>Trạng thái</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
              <Pressable
                style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: selectedStatus === 'ALL' ? '#3B82F6' : '#E2E8F0', backgroundColor: selectedStatus === 'ALL' ? '#EFF6FF' : '#FFFFFF' }}
                onPress={() => setSelectedStatus('ALL')}
              >
                <Text style={{ color: selectedStatus === 'ALL' ? '#166534' : '#475569', fontSize: 13, fontWeight: '500' }}>Tất cả</Text>
              </Pressable>
              {['DANG_PHA_CHE', 'CHO_LAY_MON', 'DANG_PHUC_VU', 'CHO_THANH_TOAN', 'DA_THANH_TOAN', 'HOAN_TAT', 'DA_HUY'].map(status => {
                const style = getStatusStyle(status);
                const isSelected = selectedStatus === status;
                return (
                  <Pressable
                    key={status}
                    style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: isSelected ? '#3B82F6' : '#E2E8F0', backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF' }}
                    onPress={() => setSelectedStatus(status)}
                  >
                    <Text style={{ color: isSelected ? '#166534' : '#475569', fontSize: 13, fontWeight: '500' }}>{style.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              style={{ width: '100%', padding: 14, backgroundColor: '#3B82F6', borderRadius: 12, alignItems: 'center' }}
              onPress={() => setShowFilterModal(false)}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 15 }}>Áp dụng</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <InvoiceHistoryModal
        isVisible={!!selectedInvoiceId}
        invoiceId={selectedInvoiceId}
        onClose={() => setSelectedInvoiceId(null)}
      />
    </View>
  );
};

export default OrderHistory;
