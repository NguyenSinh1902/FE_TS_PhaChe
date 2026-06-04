import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Coffee, Package, Archive, PlusCircle, LogOut, History } from 'lucide-react-native';
import styles from './Sidebar.styles';
import safeAsyncStorage from '../../utils/storage';
import ProfileModal from './ProfileModal';
import { Alert } from 'react-native';

const Sidebar = ({ activeTab, onNavigate, isCollapsed, onToggleCollapse }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isProfileVisible, setIsProfileVisible] = useState(false);
  const sidebarWidth = useRef(new Animated.Value(isCollapsed ? 100 : 280)).current;

  useEffect(() => {
    const loadUser = async () => {
      const userStr = await safeAsyncStorage.getItem('user');
      if (userStr) {
        setCurrentUser(JSON.parse(userStr));
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    Animated.timing(sidebarWidth, {
      toValue: isCollapsed ? 100 : 280,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isCollapsed]);

  const handleLogout = async () => {
    setIsProfileVisible(false);
    await safeAsyncStorage.removeItem('token');
    await safeAsyncStorage.removeItem('user');
    if (onNavigate) {
      onNavigate('Start', { reset: true });
    }
  };

  const navItems = [
    { id: 'Dashboard', IconComponent: Coffee, title: 'Order Đang Chờ' },
    { id: 'Inventory', IconComponent: Package, title: 'Nấu Mẻ / Sơ Chế' },
    { id: 'Stock', IconComponent: Archive, title: 'Quản Lý Kho' },
    { id: 'RecipeConfig', IconComponent: Package, title: 'Cấu Hình Recipe' },
    { id: 'PortionConfig', IconComponent: Coffee, title: 'Định Lượng Ly' },
    { id: 'OrderHistory', IconComponent: History, title: 'Lịch sử đơn hàng' },
  ];

  return (
    <Animated.View style={[styles.sidebar, { width: sidebarWidth, flex: undefined }]}>
      <TouchableOpacity activeOpacity={0.7} delayPressIn={0} style={styles.sidebarHeaderBtn} onPress={onToggleCollapse}>
        <View style={styles.logoCircle}><Text style={{ fontSize: 18 }}>🍵</Text></View>
        {!isCollapsed && (
          <View style={styles.appTitleWrapper}>
            <Text style={styles.appTitle} numberOfLines={1}>MatchTea</Text>
            <Text style={styles.appSubtitle} numberOfLines={1}>App Pha chế</Text>
          </View>
        )}
      </TouchableOpacity>

      <View style={[styles.sidebarBody, isCollapsed && { alignItems: 'center', paddingHorizontal: 10 }]}>
        <LinearGradient colors={['#60A5FA', '#1D4ED8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.sidebarGradientInner} />
        {navItems.map((menu) => (
          <TouchableOpacity
            key={menu.id}
            activeOpacity={0.7} delayPressIn={0}
            style={[styles.navItem, activeTab === menu.id && styles.navItemActive]}
            onPress={() => onNavigate(menu.id)}
          >
            <View style={[styles.navIconCircle, isCollapsed && { marginRight: 0 }]}>
              <menu.IconComponent size={18} color="#2563EB" strokeWidth={2} />
            </View>
            {!isCollapsed && <Text style={styles.navText} numberOfLines={1}>{menu.title}</Text>}
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity 
        activeOpacity={0.7} 
        delayPressIn={0} 
        style={[styles.sidebarFooterBtn, isCollapsed && { justifyContent: 'center', padding: 8 }]}
        onPress={() => setIsProfileVisible(true)}
      >
        <View style={[styles.userAvatar, isCollapsed && { marginRight: 0 }, { overflow: 'hidden' }]}>
          {currentUser?.avatar || currentUser?.hinhAnh ? (
            <Image 
              source={{ uri: currentUser.avatar || currentUser.hinhAnh }} 
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
          ) : (
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#2563EB' }}>
              {currentUser?.hoTen ? currentUser.hoTen.split(' ').pop().substring(0, 2).toUpperCase() : 'PC'}
            </Text>
          )}
        </View>
        {!isCollapsed && (
          <View style={{ flex: 1 }}>
            <Text style={styles.userName} numberOfLines={1}>{currentUser?.hoTen || 'Đang tải...'}</Text>
            <Text style={styles.shiftText} numberOfLines={1}>Pha chế</Text>
          </View>
        )}
      </TouchableOpacity>

      <ProfileModal
        visible={isProfileVisible}
        onClose={() => setIsProfileVisible(false)}
        onLogout={handleLogout}
      />
    </Animated.View>
  );
};

export default Sidebar;
