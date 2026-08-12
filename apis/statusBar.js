import { Dimensions, Platform, StatusBar } from 'react-native';

const { height, width } = Dimensions.get('window');

const isIphoneNotch = () => {
  if (Platform.OS === 'ios') {
    return height >= 812 || width >= 812;
  }
  return false;
};

export const getStatusBarHeight = () => {
  if (Platform.OS === 'ios') {
    return isIphoneNotch() ? 54 : 44;
  }
  return StatusBar.currentHeight || 30;
};

export const getExtraTopPadding = () => {
  if (Platform.OS === 'ios') {
    return isIphoneNotch() ? 12 : 6;
  }
  return 0;
};

export const getSafeAreaTop = () => {
  if (Platform.OS === 'ios') {
    return isIphoneNotch() ? 12 : 0;
  }
  return 0;
};

export const getHeaderHeight = () => {
  return getStatusBarHeight() + 50;
};

export const getScrollTopPadding = () => {
  return getStatusBarHeight() + 58;
};