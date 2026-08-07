import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
    USER_TOKEN: 'userToken',
    USER_DATA: 'userData',
    AUTH_DATA: 'authData',
    IS_LOGGED_IN: 'isLoggedIn'
};

export const storeAuthData = async (responseData) => {
    try {
        // Specific fields extract karo
        const userData = {
            name: responseData.data.name || '',
            email: responseData.data.email || '',
            phone: responseData.data.phone || '',
            age: responseData.data.age || '',
            gender: responseData.data.gender || '',
            // Agar aur fields chahiye to neeche add karo
            status: responseData.data.status,
            role: responseData.data.role,
            profile_img: responseData.data.profile_img,
            profile_complete_status: responseData.data.profile_complete_status,
        };

        const authData = {
            token: responseData.token,
            user: userData,
            isLoggedIn: true,
            loginTimestamp: Date.now()
        };
        
        await AsyncStorage.multiSet([
            [STORAGE_KEYS.USER_TOKEN, responseData.token],
            [STORAGE_KEYS.USER_DATA, JSON.stringify(userData)],
            [STORAGE_KEYS.AUTH_DATA, JSON.stringify(authData)],
            [STORAGE_KEYS.IS_LOGGED_IN, JSON.stringify(true)]
        ]);
        
        return true;
    } catch (error) {
        console.error('Error storing auth data:', error);
        return false;
    }
};

export const saveToken = async (token) => {
  try {
    await AsyncStorage.setItem("userToken", token);
  } catch (e) {
    console.log("Error saving token", e);
  }
};

export const getToken = async () => {
    try {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.USER_TOKEN);
        return token;
    } catch (error) {
        console.error('Error getting token:', error);
        return null;
    }
};

export const removeToken = async () => {
  await AsyncStorage.removeItem("userToken");
};

export const setToken = async (token) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_TOKEN, token);
    } catch (error) {
        console.error('Error setting token:', error);
    }
};

export const getUserData = async () => {
    try {
        const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
        return userData ? JSON.parse(userData) : null;
    } catch (error) {
        console.error('Error getting user data:', error);
        return null;
    }
};

export const getAuthData = async () => {
    try {
        const authData = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_DATA);
        return authData ? JSON.parse(authData) : null;
    } catch (error) {
        console.error('Error getting auth data:', error);
        return null;
    }
};

export const isLoggedIn = async () => {
    try {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.USER_TOKEN);
        const isLoggedInValue = await AsyncStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN);
        return !!(token || isLoggedInValue === 'true');
    } catch (error) {
        console.error('Error checking login status:', error);
        return false;
    }
};

export const getUserField = async (field) => {
    try {
        const userData = await getUserData();
        return userData ? userData[field] : null;
    } catch (error) {
        console.error(`Error getting user field ${field}:`, error);
        return null;
    }
};

export const clearAuthData = async () => {
    try {
        await AsyncStorage.multiRemove([
            STORAGE_KEYS.USER_TOKEN,
            STORAGE_KEYS.USER_DATA,
            STORAGE_KEYS.AUTH_DATA,
            STORAGE_KEYS.IS_LOGGED_IN
        ]);
        return true;
    } catch (error) {
        console.error('Error clearing auth data:', error);
        return false;
    }
};

export const updateUserField = async (field, value) => {
    try {
        const userData = await getUserData();
        if (userData) {
            userData[field] = value;
            await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
            
            const authData = await getAuthData();
            if (authData) {
                authData.user[field] = value;
                await AsyncStorage.setItem(STORAGE_KEYS.AUTH_DATA, JSON.stringify(authData));
            }
            return true;
        }
        return false;
    } catch (error) {
        console.error(`Error updating user field ${field}:`, error);
        return false;
    }
};

export const getAllStorageData = async () => {
    try {
        const keys = await AsyncStorage.getAllKeys();
        const stores = await AsyncStorage.multiGet(keys);
        const data = {};
        stores.forEach(([key, value]) => {
            data[key] = value;
        });
        return data;
    } catch (error) {
        console.error('Error getting all storage data:', error);
        return {};
    }
};

export const isAuthenticated = async () => {
    try {
        const token = await getToken();
        return !!token;
    } catch (error) {
        console.error('Error checking authentication:', error);
        return false;
    }
};