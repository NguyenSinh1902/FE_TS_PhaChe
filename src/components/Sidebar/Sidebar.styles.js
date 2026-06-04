import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  // SIDEBAR
  sidebar: {
    backgroundColor: '#EFF6FF',
    paddingTop: 45, // Đẩy content xuống để né status bar nhưng vẫn giữ nền xanh tràn lên trên
    paddingBottom: 24,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    borderRightWidth: 1,
    borderColor: '#E2E8F0',
    zIndex: 20,
    height: '100%',
  },
  sidebarHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DBEAFE',
    padding: 12,
    borderRadius: 15,
    marginBottom: 24,
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  appTitleWrapper: { flex: 1 },
  appTitle: { fontSize: 14, fontWeight: '900', color: '#1E3A8A' }, // Thu nhỏ xíu để hết bị ẩn
  appSubtitle: { fontSize: 12, color: '#3B82F6' },

  sidebarBody: {
    flex: 1,
    borderRadius: 30,
    paddingVertical: 24,
    paddingHorizontal: 12,
    gap: 8,
    overflow: 'hidden', // Yêu cầu để bọc Gradient
    position: 'relative',
  },
  sidebarGradientInner: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 30,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  navItemActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  navIconCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#FFFFFF', marginRight: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  navText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

  sidebarFooterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DBEAFE',
    padding: 12,
    borderRadius: 15,
    marginTop: 24,
  },
  userAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#FFFFFF', marginRight: 12,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  userName: { fontSize: 15, fontWeight: '800', color: '#1E3A8A' },
  shiftText: { fontSize: 12, color: '#3B82F6', fontWeight: '600', marginTop: 2 },
});
