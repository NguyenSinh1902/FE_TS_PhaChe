import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    padding: 24,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: { fontSize: 28, fontWeight: '900', color: '#172554' },
  headerSubtitle: { fontSize: 16, color: '#1E40AF', marginTop: 4 },
  
  mainLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  masterCol: {
    width: 320,
    backgroundColor: '#FFF',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  colTitle: {
    padding: 16,
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
    backgroundColor: '#F1F5F9',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  list: { flex: 1 },
  item: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemActive: { backgroundColor: '#EFF6FF', borderLeftWidth: 4, borderLeftColor: '#2563EB' },
  itemName: { fontSize: 15, fontWeight: '600', color: '#475569' },
  itemNameActive: { color: '#1D4ED8', fontWeight: '800' },

  detailCol: { flex: 1, backgroundColor: '#F8FAFC' },
  detailTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 24 },
  emptyText: { fontSize: 16, color: '#94A3B8' },

  bienTheCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bienTheTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },

  tableHeader: {
    flexDirection: 'row',
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#E2E8F0',
    marginBottom: 8,
  },
  th: { fontSize: 14, fontWeight: '700', color: '#64748B' },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  td: { justifyContent: 'center' },
  inlineInput: {
    height: 40,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 15,
    backgroundColor: '#FFF',
    width: 100,
  },
  updateBtn: { backgroundColor: '#2563EB', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  deleteBtn: { backgroundColor: '#EF4444', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  addBtn: { backgroundColor: '#2563EB', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, width: 140, alignItems: 'center' },
  btnTextWhite: { color: '#FFF', fontWeight: '700', fontSize: 13 },

  addRow: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 8, marginTop: 8 },
  nlChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: '#E2E8F0', marginRight: 8 },
  nlChipActive: { backgroundColor: '#2563EB' },
  nlChipText: { fontSize: 13, color: '#475569', fontWeight: '600' },
  nlChipTextActive: { color: '#FFF' },
});
