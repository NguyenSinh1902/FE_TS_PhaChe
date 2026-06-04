import React, { useState, useEffect, useCallback, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, View, ActivityIndicator, Dimensions, DeviceEventEmitter, LogBox } from 'react-native';

// Dùng Dimensions.get (static, 1 lần) thay vì useWindowDimensions (đăng ký event mỗi render)
const { width: WINDOW_WIDTH } = Dimensions.get('window');
const IS_TABLET = WINDOW_WIDTH >= 768;
import safeAsyncStorage from './src/utils/storage';
import { RealtimeProvider } from './src/context/RealtimeContext';
import { NotificationProvider } from './src/context/NotificationContext';

LogBox.ignoreAllLogs();

import Sidebar from './src/components/Sidebar';
import BottomNav from './src/components/BottomNav';

import ManHinhChao from './src/screens/ManHinhChao';
import Login from './src/screens/Login';
import Register from './src/screens/Register';
import VerifyOTP from './src/screens/Register/VerifyOTP';
import ForgotPassword from './src/screens/ForgotPassword';
import Dashboard from './src/screens/Dashboard';
import Inventory from './src/screens/Inventory';
import Stock from './src/screens/Stock';
import RecipeConfig from './src/screens/RecipeConfig';
import PortionConfig from './src/screens/PortionConfig';
import OrderHistory from './src/screens/OrderHistory';

const Stack = createNativeStackNavigator();
const TabStack = createNativeStackNavigator();

const MainAppTabs = ({ navigation, route }) => {
  // IS_TABLET dùng hằng số static — không subscribe event xoay màn hình
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [currentTab, setCurrentTab] = useState(route?.params?.screen || 'Dashboard');

  // useCallback — giữ reference ổn định, tránh TabStack tạo lại component mỗi render
  const handleNavigate = useCallback((screen, params) => {
    if (['Welcome', 'Login', 'Register', 'VerifyOTP', 'ForgotPassword'].includes(screen)) {
      if (params?.reset) {
        navigation.reset({ index: 0, routes: [{ name: screen }] });
      } else {
        navigation.navigate(screen, params);
      }
      return;
    }
    setCurrentTab(screen); // Eager update
    if (params?.reset) {
      navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen, params: params?.params || {} } }] });
    } else {
      navigation.navigate('Main', { screen, params });
    }
  }, [navigation]);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarCollapsed(prev => !prev);
  }, []);

  // renderScreen dùng useCallback — không tạo lại function mỗi render
  const makeScreen = useCallback((Component) => {
    return ({ route: childRoute }) => (
      <Component
        params={childRoute.params || {}}
        onNavigate={handleNavigate}
      />
    );
  }, [handleNavigate]);

  // Mỗi screen được memo hóa bằng useMemo nếu cần, đây dùng ref cố định
  const DashboardScreen = useRef(makeScreen(Dashboard)).current;
  const InventoryScreen = useRef(makeScreen(Inventory)).current;
  const StockScreen = useRef(makeScreen(Stock)).current;
  const RecipeConfigScreen = useRef(makeScreen(RecipeConfig)).current;
  const PortionConfigScreen = useRef(makeScreen(PortionConfig)).current;
  const OrderHistoryScreen = useRef(makeScreen(OrderHistory)).current;

  return (
    <View style={{ flex: 1, flexDirection: IS_TABLET ? 'row' : 'column', backgroundColor: '#F8FAFC' }}>
      {IS_TABLET && (
        <Sidebar
          activeTab={currentTab}
          onNavigate={handleNavigate}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
        />
      )}
      <View style={{ flex: 1 }}>
        <TabStack.Navigator
          screenOptions={{ headerShown: false, animation: 'none' }}
          screenListeners={{
            state: (e) => {
              // Sync state khi nhấn nút Back cứng Android
              if (e.data?.state?.routes) {
                const routes = e.data.state.routes;
                const activeRouteName = routes[routes.length - 1].name;
                setCurrentTab(activeRouteName);
              }
            }
          }}
        >
          <TabStack.Screen name="Dashboard" component={DashboardScreen} />
          <TabStack.Screen name="Inventory" component={InventoryScreen} />
          <TabStack.Screen name="Stock" component={StockScreen} />
          <TabStack.Screen name="RecipeConfig" component={RecipeConfigScreen} />
          <TabStack.Screen name="PortionConfig" component={PortionConfigScreen} />
          <TabStack.Screen name="OrderHistory" component={OrderHistoryScreen} />
        </TabStack.Navigator>
      </View>
      {!IS_TABLET && (
        <BottomNav
          activeTab={currentTab}
          onNavigate={handleNavigate}
        />
      )}
    </View>
  );
};

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState('Welcome');

  useEffect(() => {
    checkLoginSession();

    // ─── FCM Setup ─────────────────────────────────────────────────────────────────────
    let unsubscribeFCM = () => { };
    try {
      const messaging = require('@react-native-firebase/messaging').default;

      const setupFCM = async () => {
        try {
          const authStatus = await messaging().requestPermission();
          const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;
          if (enabled) {
            await messaging().subscribeToTopic('PHA_CHE');
            console.log('[FCM] ✅ Subscribed to pha_che topic');
          }
        } catch (e) {
          console.log('[FCM] Permission error:', e.message);
        }
      };
      setupFCM();

      unsubscribeFCM = messaging().onMessage(async remoteMessage => {
        DeviceEventEmitter.emit('FCM_MESSAGE', remoteMessage);
      });
    } catch (e) {
      console.log('[FCM] Package not installed yet – skip FCM setup');
    }

    return () => unsubscribeFCM();
  }, []);

  const checkLoginSession = async () => {
    try {
      const token = await safeAsyncStorage.getItem('token');
      const userStr = await safeAsyncStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;

      if (token && user && user.vaiTro === 'PHA_CHE') {
        setInitialRoute('Dashboard');
      } else {
        // Nếu có token nhưng vai trò không hợp lệ, xóa session
        if (token) {
          await safeAsyncStorage.removeItem('token');
          await safeAsyncStorage.removeItem('user');
        }
        setInitialRoute('Welcome');
      }
    } catch (e) {
      setInitialRoute('Welcome');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const renderScreen = (Component, extraProps = {}) => {
    return ({ navigation, route }) => (
      <Component
        {...extraProps}
        route={route}
        params={route.params || {}}
        onNavigate={(screen, params) => {
          if (params?.goBack) {
            navigation.goBack();
          } else if (params?.reset) {
            navigation.reset({
              index: 0,
              routes: [{ name: screen, params: params?.params || {} }],
            });
          } else {
            navigation.navigate(screen, params);
          }
        }}
      />
    );
  };

  return (
    <NotificationProvider>
      <RealtimeProvider>
        <NavigationContainer>
          <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
          <Stack.Navigator
            initialRouteName={initialRoute === 'Dashboard' ? 'Main' : initialRoute}
            screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
          >
            <Stack.Screen name="Welcome" component={renderScreen(ManHinhChao)} />
            <Stack.Screen name="Login" component={renderScreen(Login)} />
            <Stack.Screen name="Register" component={renderScreen(Register)} />
            <Stack.Screen name="VerifyOTP" component={renderScreen(VerifyOTP)} />
            <Stack.Screen name="ForgotPassword" component={renderScreen(ForgotPassword)} />
            <Stack.Screen name="Main" component={MainAppTabs} />
          </Stack.Navigator>
        </NavigationContainer>
      </RealtimeProvider>
    </NotificationProvider>
  );
};

export default App;
