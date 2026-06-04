import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const Toast = ({ message, type = 'success', onHide }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    if (message) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 300, useNativeDriver: true })
      ]).start();

      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: -20, duration: 300, useNativeDriver: true })
        ]).start(() => {
          if (onHide) onHide();
        });
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [message]);

  if (!message) return null;

  const isSuccess = type === 'success';
  const colors = isSuccess ? ['#DCFCE7', '#EFF6FF'] : ['#FEE2E2', '#FEF2F2'];
  const icon = isSuccess ? '✅' : '❌';
  const textColor = isSuccess ? '#166534' : '#991B1B';
  const borderColor = isSuccess ? '#BBF7D0' : '#FECACA';

  return (
    <View style={styles.toastWrapper}>
      <Animated.View style={[styles.toastContainer, { opacity, transform: [{ translateY }] }]}>
        <LinearGradient colors={colors} style={[styles.toastGradient, { borderColor }]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          <Text style={styles.toastIcon}>{icon}</Text>
          <Text style={[styles.toastText, { color: textColor }]}>{message}</Text>
        </LinearGradient>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  toastWrapper: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  toastContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  toastGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 24,
    borderWidth: 1,
  },
  toastIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  toastText: {
    fontSize: 16,
    fontWeight: '700',
  }
});

export default Toast;
