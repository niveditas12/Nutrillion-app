// utils/statusBar.js
import { Dimensions, Platform, StatusBar } from 'react-native';

const { height, width } = Dimensions.get('window');

// iPhone notch detection
const isIphoneNotch = () => {
  if (Platform.OS === 'ios') {
    return height >= 812 || width >= 812;
  }
  return false;
};

// Dynamic Status Bar Height
export const getStatusBarHeight = () => {
  if (Platform.OS === 'ios') {
    return isIphoneNotch() ? 54 : 44;
  }
  return StatusBar.currentHeight || 30;
};

// Extra padding for iPhone notch
export const getExtraTopPadding = () => {
  if (Platform.OS === 'ios') {
    return isIphoneNotch() ? 12 : 6;
  }
  return 0;
};

// Safe area top inset
export const getSafeAreaTop = () => {
  if (Platform.OS === 'ios') {
    return isIphoneNotch() ? 12 : 0;
  }
  return 0;
};

// Full header height
export const getHeaderHeight = () => {
  return getStatusBarHeight() + 50;
};

// Scroll content top padding
export const getScrollTopPadding = () => {
  return getStatusBarHeight() + 58;
};