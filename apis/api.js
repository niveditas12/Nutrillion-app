import axios from "axios";
import { getToken, storeAuthData } from "./storageService";

const api = axios.create({
    baseURL: "https://web.nutrillion.one",
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

api.interceptors.request.use(
    async (config) => {
        const token = await getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const SEND_OTP = "/api/auth/send_otp";
export const OTP_VERIFY = "/api/auth/otp_verify";
export const CREATE_APPOINTMENT = "/api/user_appointments/create";
export const GET_APPOINTMENTS = "/api/appointments/user/get";
export const CREATE_ORDER = "/api/web/create-order";
export const VERIFY_PAYMENT = "/api/web/verify-payment";
export const STATIC_GET = "/api/web/static_get";
export const GET_USER_DASHBOARD = "/api/users/dashboard";
export const GET_USER_PROFILE = "/api/users/profile";
export const UPDATE_USER_PROFILE = "/api/users/profile/update";
export const GET_PROGRAM = "/programs/get";
export const CREATE_PURCHASE_ORDER = "/purchase/create-order";
export const VERIFY_PURCHASE_PAYMENT = "/purchase/verify-payment";
export const GET_MY_PURCHASES = "/purchase/my-purchases";
export const GET_TERMS_CONDITIONS = "/api/web/static_get";
export const APPOINTMENT_INQUIRY = "/api/appointments/inquiry";
export const GET_MY_TEST_REPORTS = "/purchase/my-test-reports";

export const sendOtp = async (phoneNumber) => {
    try {
        const response = await api.post(SEND_OTP, {
            phone: phoneNumber
        });
        return response.data;
    } catch (error) {
        console.error("Send OTP Error:", error.response?.data || error.message);
        throw error;
    }
};

export const verifyOtp = async (phoneNumber, otp) => {
    try {
        const response = await api.post(OTP_VERIFY, {
            phone: phoneNumber,
            otp: otp,
        });

        if (response.data && response.data.status === true && response.data.token) {
            await storeAuthData(response.data);
            
            return response.data;
        }

        return response.data;
    } catch (error) {
        console.error("Verify OTP Error:", error.response?.data || error.message);
        throw error;
    }
};

export const createAppointment = async (appointmentData) => {
    try {
        const response = await api.post(CREATE_APPOINTMENT, appointmentData);
        return response.data;
    } catch (error) {
        console.error("Create Appointment Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
        });

        const customError = new Error(error.response?.data?.message || "Failed to create appointment");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};

export const getAppointments = async (page = 1, limit = 10) => {
    try {
        const response = await api.get(`${GET_APPOINTMENTS}?page=${page}&limit=${limit}`);
        return response.data;
    } catch (error) {
        console.error("Get Appointments Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });

        const customError = new Error(error.response?.data?.message || "Failed to fetch appointments");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};

export const createOrder = async (orderData) => {
    try {
        const response = await axios.post(
            `https://web.nutrillion.one${CREATE_ORDER}`,
            orderData,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            }
        );

        return response.data;
    } catch (error) {
        if (error.response?.data && typeof error.response.data === 'string') {
        }
        throw error;
    }
};
export const verifyPayment = async (data) => {
    try {
        const response = await api.post(VERIFY_PAYMENT, data);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const staticGet = async () => {
    try {
        const response = await api.get(STATIC_GET);
        return response.data;
    } catch (error) {
        console.error("Static Get Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });
        const customError = new Error(error.response?.data?.message || "Failed to fetch static data");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};
export const getUserDashboard = async () => {
    try {
        const response = await api.get(GET_USER_DASHBOARD);
        return response.data;
    } catch (error) {
        console.error("Get User Dashboard Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });

        const customError = new Error(error.response?.data?.message || "Failed to fetch dashboard data");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};

export const getUserProfile = async () => {
    try {
        const response = await api.get(GET_USER_PROFILE);
        return response.data;
    } catch (error) {
        console.error("Get User Profile Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });

        const customError = new Error(error.response?.data?.message || "Failed to fetch profile data");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};

export const updateUserProfile = async (profileData) => {
  try {
    const response = await api.put(
      UPDATE_USER_PROFILE,
      profileData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Update User Profile Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });

    throw new Error(
      error.response?.data?.message || "Failed to update profile"
    );
  }
};

export const getProgram = async () => {
    try {
        const response = await api.get(GET_PROGRAM);
        return response.data;
    } catch (error) {
        console.error("Get Program Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });

        const customError = new Error(error.response?.data?.message || "Failed to fetch program data");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};
export const createPurchaseOrder = async (orderData) => {
    try {
        const response = await api.post(CREATE_PURCHASE_ORDER, orderData);
        return response.data;
    } catch (error) {
        console.error("Create Purchase Order Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            orderData: orderData
        });

        const customError = new Error(error.response?.data?.message || "Failed to create purchase order");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};

export const verifyPurchasePayment = async (paymentData) => {
    try {
        if (!paymentData.razorpay_order_id || !paymentData.razorpay_payment_id || 
            !paymentData.razorpay_signature || !paymentData.purchase_id) {
            throw new Error("All payment verification fields are required");
        }

        const response = await api.post(VERIFY_PURCHASE_PAYMENT, {
            razorpay_order_id: paymentData.razorpay_order_id,
            razorpay_payment_id: paymentData.razorpay_payment_id,
            razorpay_signature: paymentData.razorpay_signature,
            purchase_id: paymentData.purchase_id
        });

        return response.data;
    } catch (error) {
        console.error("Verify Purchase Payment Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            paymentData: {
                ...paymentData,
                razorpay_signature: paymentData.razorpay_signature ? "[HIDDEN]" : undefined // Hide signature in logs
            }
        });

        const customError = new Error(error.response?.data?.message || "Failed to verify payment");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};

export const getMyPurchases = async (page = 1, limit = 10) => {
    try {
        const response = await api.get(`${GET_MY_PURCHASES}?page=${page}&limit=${limit}`);
        return response.data;
    } catch (error) {
        console.error("Get My Purchases Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            page: page,
            limit: limit
        });

        const customError = new Error(error.response?.data?.message || "Failed to fetch purchases");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};

export const getTermsConditions = async () => {
  try {
    const response = await api.get(GET_TERMS_CONDITIONS);
    return response.data;
  } catch (error) {
    console.error("Error fetching privacy policy:", error);
    return { status: false, message: "Failed to fetch privacy policy", error: error.message };
  }
};

export const appointmentInquiry = async (inquiryData) => {
    try {
        const response = await api.post(APPOINTMENT_INQUIRY, inquiryData);
        return response.data;
    } catch (error) {
        console.error("Appointment Inquiry Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            inquiryData: inquiryData
        });

        const customError = new Error(error.response?.data?.message || "Failed to submit appointment inquiry");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};

export const getMyTestReports = async (page = 1, limit = 10) => {
    try {
        const response = await api.get(`${GET_MY_TEST_REPORTS}?page=${page}&limit=${limit}`);
        return response.data;
    } catch (error) {
        console.error("Get My Test Reports Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            page: page,
            limit: limit
        });

        const customError = new Error(error.response?.data?.message || "Failed to fetch test reports");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};