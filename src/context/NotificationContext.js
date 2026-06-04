import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { DeviceEventEmitter, Animated, Dimensions, TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import safeAsyncStorage from '../utils/storage';

let messaging;
try {
    messaging = require('@react-native-firebase/messaging').default;
} catch (e) { /* ignore if not installed */ }

const NotificationContext = createContext(null);

const { width } = Dimensions.get('window');

import LinearGradient from 'react-native-linear-gradient';

const TOAST_CONFIG = {
    new_order: {
        colors: ['#92400E', '#F59E0B'],
        shadowColor: '#D97706',
        icon: '🔔',
        title: 'Đơn hàng mới!',
    },
    cancel: {
        colors: ['#7F1D1D', '#DC2626'],
        shadowColor: '#991B1B',
        icon: '🚨',
        title: 'Cảnh báo / Hủy món!',
    },
    complete: {
        colors: ['#065F46', '#059669'],
        shadowColor: '#047857',
        icon: '✅',
        title: 'Hoàn tất',
    },
    info: {
        colors: ['#1E3A5F', '#1D4ED8'],
        shadowColor: '#1E40AF',
        icon: '🔔',
        title: 'Thông báo',
    },
};

const ToastBanner = ({ notification, onDismiss }) => {
    const slideY = useRef(new Animated.Value(-150)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!notification) return;

        Animated.parallel([
            Animated.spring(slideY, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }),
            Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        ]).start();

        const timer = setTimeout(() => {
            Animated.parallel([
                Animated.timing(slideY, { toValue: -150, duration: 250, useNativeDriver: true }),
                Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
            ]).start(() => onDismiss());
        }, 4000);

        return () => clearTimeout(timer);
    }, [notification]);

    if (!notification) return null;

    const config = TOAST_CONFIG[notification.type] || TOAST_CONFIG.info;

    return (
        <Animated.View
            style={[
                toastStyles.wrapper,
                { transform: [{ translateY: slideY }], opacity }
            ]}
            pointerEvents="box-none"
        >
            <TouchableOpacity style={[toastStyles.pressable, { shadowColor: config.shadowColor }]} activeOpacity={0.9} onPress={onDismiss}>
                <LinearGradient colors={config.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={toastStyles.container}>
                    <View style={toastStyles.iconWrap}>
                        <Text style={toastStyles.icon}>{config.icon}</Text>
                        <View style={toastStyles.pingRing} />
                    </View>
                    <View style={toastStyles.textWrap}>
                        <Text style={toastStyles.title} numberOfLines={1}>{notification.title}</Text>
                        <Text style={toastStyles.body} numberOfLines={2}>{notification.body}</Text>
                    </View>
                    <View style={toastStyles.closeBtn}>
                        <Text style={toastStyles.closeText}>✕</Text>
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        </Animated.View>
    );
};

const toastStyles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        top: 50,
        alignSelf: 'center',
        width: '90%',
        maxWidth: 550,
        zIndex: 9999,
        elevation: 9999,
    },
    pressable: {
        borderRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 14,
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        paddingHorizontal: 20,
        borderRadius: 20,
    },
    iconWrap: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.18)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
        position: 'relative',
    },
    icon: { fontSize: 24 },
    pingRing: {
        position: 'absolute',
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.4)',
    },
    textWrap: { flex: 1 },
    title: {
        color: '#FFFFFF',
        fontWeight: '800',
        fontSize: 15,
        marginBottom: 2,
    },
    body: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 14,
        fontWeight: '500',
        lineHeight: 20,
    },
    closeBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.18)',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    closeText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },
});

/**
 * Provider bọc toàn bộ app, lắng nghe FCM event từ DeviceEventEmitter
 */
export function NotificationProvider({ children }) {
    const [notifications, setNotifications] = useState([]);
    const [toast, setToast] = useState(null);
    const toastKey = useRef(0);

    // Tải thông báo từ AsyncStorage khi Provider mount
    useEffect(() => {
        const loadNotifications = async () => {
            try {
                const raw = await safeAsyncStorage.getItem('app_notifications');
                if (raw) {
                    setNotifications(JSON.parse(raw));
                }
            } catch (e) {
                console.log('[Notification] Load error:', e);
            }
        };
        loadNotifications();
    }, []);

    // Helper: parse remoteMessage thành object notification chuẩn
    const parseRemoteMessage = (remoteMessage) => {
        const { notification, data } = remoteMessage;
        const title = notification?.title || data?.title || 'Thông báo';
        const body = notification?.body || data?.body || '';
        const isCancelled = title.includes('HỦY') || title.includes('🚨');
        const isNewOrder = title.includes('🔔') || title.includes('Đơn hàng mới') || title.includes('Đơn Online');
        return {
            id: String(Date.now()),
            title,
            body,
            time: new Date().toISOString(),
            type: isCancelled ? 'cancel' : isNewOrder ? 'new_order' : 'complete',
            isNew: true,
        };
    };

    const pushNotification = (noti) => {
        setNotifications(prev => {
            const updated = [noti, ...prev].slice(0, 50);
            safeAsyncStorage.setItem('app_notifications', JSON.stringify(updated)).catch(e => console.log(e));
            return updated;
        });
        setToast(noti);
    };

    // [1] Foreground: app đang mở, FCM gọi onMessage → App.js emit FCM_MESSAGE
    useEffect(() => {
        const sub = DeviceEventEmitter.addListener('FCM_MESSAGE', (remoteMessage) => {
            pushNotification(parseRemoteMessage(remoteMessage));
        });
        return () => sub.remove();
    }, []);

    // [2] Background → Foreground: user tap vào notification ở system tray khi app đang chạy nền
    useEffect(() => {
        if (!messaging) return;
        try {
            const unsubscribe = messaging().onNotificationOpenedApp((remoteMessage) => {
                if (remoteMessage) {
                    pushNotification(parseRemoteMessage(remoteMessage));
                }
            });
            return () => unsubscribe();
        } catch (e) {
            console.log('[Notification] onNotificationOpenedApp error:', e.message);
        }
    }, []);

    // [3] Quit state: app bị tắt hoàn toàn, user tap notification → app mở lại
    useEffect(() => {
        if (!messaging) return;
        try {
            messaging().getInitialNotification().then((remoteMessage) => {
                if (remoteMessage) {
                    pushNotification(parseRemoteMessage(remoteMessage));
                }
            });
        } catch (e) {
            console.log('[Notification] getInitialNotification error:', e.message);
        }
    }, []);

    const markAllRead = () => {
        setNotifications(prev => {
            const updated = prev.map(n => ({ ...n, isNew: false }));
            safeAsyncStorage.setItem('app_notifications', JSON.stringify(updated)).catch(e => console.log(e));
            return updated;
        });
    };

    const showToastMsg = (title, body, type = 'success') => {
        const isError = type === 'error' || type === 'cancel';
        const newNoti = {
            id: String(++toastKey.current),
            title,
            body,
            time: new Date(),
            type: isError ? 'cancel' : 'complete',
            isNew: false, // Don't add to notification center history by default unless wanted, but let's just make it a pure toast
        };
        setToast(newNoti);
    };

    const unreadCount = notifications.filter(n => n.isNew).length;

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, markAllRead, showToast: showToastMsg }}>
            {children}
            <ToastBanner notification={toast} onDismiss={() => setToast(null)} />
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    return useContext(NotificationContext);
}
