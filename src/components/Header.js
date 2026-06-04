import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform, StatusBar, TextInput } from 'react-native';
import { Search, Filter } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';
import { useNotifications } from '../context/NotificationContext';
import NotificationModal from './NotificationModal';

const BellIcon = ({ color }) => (
  <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <Path d="M18 8A6 6 0 0 0 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <Path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

const DecorativeBackground = () => (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        {/* Decorative soft geometric shapes for modern UI */}
        <Circle cx="85%" cy="-20" r="100" fill="rgba(255, 255, 255, 0.08)" />
        <Circle cx="5%" cy="140" r="70" fill="rgba(255, 255, 255, 0.06)" />
        <Path d="M-50 80 Q 200 -30 500 120" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="25" />
    </Svg>
);

export default function Header({ 
    title = 'Dashboard', 
    subtitle,
    containerStyle
}) {
    const { unreadCount } = useNotifications() || { unreadCount: 0 };
    const [showNoti, setShowNoti] = useState(false);
    return (
        <LinearGradient colors={['#3B82F6', '#1E40AF']} style={[styles.headerContainer, containerStyle]}>
            {/* Shapes trang trí mờ ảo ở nền gradient */}
            <DecorativeBackground />

            {/* Đẩy nội dung xuống qua khỏi Status Bar */}
            <View style={styles.statusBarSpacing} />
            
            <View style={styles.headerContent}>
                <View style={styles.leftSection}>
                    <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
                    {subtitle ? <Text style={styles.headerSubtitle} numberOfLines={1}>{subtitle}</Text> : null}
                </View>

                <View style={styles.rightSection}>
                    <View style={styles.searchContainer}>
                        <Search size={16} color="#94A3B8" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Tìm kiếm..."
                            placeholderTextColor="#94A3B8"
                        />
                    </View>
                    <TouchableOpacity style={styles.filterButton} activeOpacity={0.8}>
                        <Filter size={18} color="#FFFFFF" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.iconButton} onPress={() => setShowNoti(true)} activeOpacity={0.7}>
                        <BellIcon color="white" />
                        {unreadCount > 0 && (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
            <NotificationModal visible={showNoti} onClose={() => setShowNoti(false)} />
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        borderBottomRightRadius: 32,
        borderBottomLeftRadius: 32,
        shadowColor: "#1D4ED8",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 8,
        zIndex: 10,
        overflow: 'hidden',
    },
    statusBarSpacing: {
        height: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 24) + 30,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingBottom: 32,
    },
    leftSection: {
        flex: 1,
        paddingRight: 10,
    },
    headerTitle: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    headerSubtitle: {
        color: '#E0E7FF',
        fontSize: 14,
        marginTop: 4,
        fontWeight: '500',
    },
    rightSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        paddingHorizontal: 12,
        height: 38,
        width: 180,
        marginRight: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    searchIcon: {
        marginRight: 6,
    },
    searchInput: {
        flex: 1,
        fontSize: 13,
        color: '#1E293B',
        height: '100%',
        padding: 0,
    },
    filterButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.25)',
        marginRight: 12,
    },
    iconButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.25)',
    },
    badge: {
        position: 'absolute',
        top: -2,
        right: -2,
        backgroundColor: '#EF4444', 
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#1E40AF', 
        paddingHorizontal: 4,
    },
    badgeText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
    }
});
