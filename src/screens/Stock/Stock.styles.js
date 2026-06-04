import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const IS_TABLET = width >= 768;

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerSubtitle: { fontSize: IS_TABLET ? 16 : 14, color: '#1E40AF', fontWeight: '500', opacity: 0.8 },
  
  stockCard: {
    width: '31%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#EFF6FF',
  },
  stockCardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    flex: 1,
    paddingRight: 8,
  },
  stockCardQuantity: {
    fontSize: 28,
    fontWeight: '900',
    color: '#2563EB',
  },
  textDanger: { color: '#EF4444' },
  textDanger: { color: '#EF4444' },

  actionGroup: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  actionBtnEdit: { backgroundColor: '#3B82F6' },
  actionBtnAdd: { backgroundColor: '#3B82F6' },
  actionBtnDestroy: { backgroundColor: '#EF4444' },
  actionBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#FFF', width: 450, borderRadius: 16, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 14, fontWeight: '700', color: '#475569', marginBottom: 8 },
  input: { height: 45, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingHorizontal: 12, fontSize: 16, color: '#1E293B', backgroundColor: '#F8FAFC' },
  inputMulti: { height: 80, textAlignVertical: 'top', paddingTop: 12 },

  btnGroup: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 24 },
  cancelBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8, backgroundColor: '#E2E8F0' },
  cancelBtnText: { color: '#475569', fontWeight: '700' },
  submitBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8, backgroundColor: '#F97316' },
  submitBtnText: { color: '#FFF', fontWeight: '700' }
});
