import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const IS_TABLET = width >= 768;

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  headerContainer: {
    paddingTop: IS_TABLET ? 40 : 50,
    paddingHorizontal: 24,
    paddingBottom: 24,
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  headerTitle: {
    fontSize: IS_TABLET ? 32 : 28,
    fontWeight: '800',
    color: '#172554',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: IS_TABLET ? 16 : 14,
    color: '#1E40AF',
    fontWeight: '500',
    opacity: 0.8,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  gridCard: {
    width: IS_TABLET ? '48%' : '100%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    minHeight: 180,
    display: 'flex',
    flexDirection: 'column',
  },
  cardContent: {
    flex: 1,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#172554',
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 16,
    color: '#1E40AF',
    fontWeight: '600',
    marginBottom: 4,
  },
  cardNote: {
    fontSize: 14,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  doneButton: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 18,
  }
});
