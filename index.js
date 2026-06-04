import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

try {
  const messaging = require('@react-native-firebase/messaging').default;
  // Lắng nghe thông báo khi app chạy ngầm (Background / Quit state)
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('[FCM Background] Đã nhận tin nhắn:', remoteMessage);
  });
} catch (error) {
  console.log('[FCM Background] Lỗi khởi tạo Firebase:', error.message);
}

AppRegistry.registerComponent(appName, () => App);
