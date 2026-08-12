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
export const GET_PROFILE_STEP_DETAILS = "/api/users/profile/step-details";
export const UPDATE_PROFILE_STEP = "/api/users/profile/update-step";
export const GET_MY_PURCHASES_WITH_PROGRAMS = "/purchase/my-purchases-with-programs";
export const GET_DIET_PLAN_DASHBOARD = "/api/users/diet-plan-dashboard";
export const GET_ALL_MY_COURSES = "/api/courses/my-courses";
export const GET_MY_COURSE_BY_SLUG = "/api/courses/my-courses";
export const GET_ASSESSMENT_START = "/api/assessments";
export const SUBMIT_ASSESSMENT_ANSWER = "/api/assessments/attempt";
export const SUBMIT_ASSESSMENT_FINAL = "/api/assessments/attempt";
export const GET_MY_RESOURCES = "/api/courses/my-resources";
export const GET_HYDRATION_DASHBOARD = "/api/hydration/dashboard";
export const GET_HYDRATION_SETTINGS = "/api/hydration/settings";
export const UPDATE_HYDRATION_SETTINGS = "/api/hydration/settings";
export const GET_HYDRATION_HISTORY = "/api/hydration/stats";
export const GET_NOTIFICATIONS = "/api/notifications";
export const GET_UNREAD_NOTIFICATIONS = "/api/notifications/unread";
export const GET_UNREAD_COUNT = "/api/notifications/unread-count";
export const MARK_NOTIFICATION_READ = "/api/notifications/read";
export const MARK_ALL_NOTIFICATIONS_READ = "/api/notifications/read-all";
export const HYDRATION_LOG = "/api/hydration/log";
export const GET_FINAL_ASSESSMENT = "/api/courses/my-assessment-final";
export const GET_CERTIFICATE_LIST = "/api/users/certificatelist";
export const GET_ALL_COURSES = "/api/web/ListAllCourses";
export const GET_COURSE_BY_SLUG = "/api/web/course";
export const CREATE_COURSE_ORDER = "/api/courses/create-order";
export const VERIFY_COURSE_PAYMENT = "/api/courses/verify-payment";
export const VALIDATE_COUPON = "/api/coupons/validate";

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
export const getProfileStepDetails = async () => {
  
  try {
    const response = await api.get(GET_PROFILE_STEP_DETAILS);
    return response.data;
  } catch (error) {
    console.error("Error fetching profile step details:", error);
    return {
      status: false,
      message: "Failed to fetch profile step details",
      error: error.message,
    };
  }
};
export const updateProfileStep = async (step, data) => {
  try {
    const formData = new FormData();
    formData.append("step", step);

    Object.keys(data).forEach((key) => {
      if (data[key] !== null && data[key] !== undefined) {
        if (key === "profilePicture" && data[key] instanceof File) {
          formData.append("profilePicture", data[key]);
        } 
        else if (key !== "profilePicture") {
          formData.append(key, data[key]);
        }
      }
    });
    const response = await api.post(UPDATE_PROFILE_STEP, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error(`Error updating ${step} step:`, {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    const customError = new Error(
      error.response?.data?.message || `Failed to update ${step} information`
    );
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};

export const getMyPurchasesWithPrograms = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(`${GET_MY_PURCHASES_WITH_PROGRAMS}?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error("Get My Purchases With Programs Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      page: page,
      limit: limit
    });

    const customError = new Error(error.response?.data?.message || "Failed to fetch purchases with programs");
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};

export const getDietPlanDashboard = async () => {
  try {
    const response = await api.get(GET_DIET_PLAN_DASHBOARD);
    return response.data;
  } catch (error) {
    console.error("Error fetching diet plan dashboard:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });

    const customError = new Error(error.response?.data?.message || "Failed to fetch diet plan dashboard");
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};

export const getAllMyCourses = async () => {
  try {
    const response = await api.get(GET_ALL_MY_COURSES);
    return response.data;
  } catch (error) {
    console.error("Error fetching courses:", error);
    return { success: false, message: "Failed to fetch courses", error: error.message };
  }
};

export const getMyCourseBySlug = async (slug) => {
  try {
    const response = await api.get(`${GET_MY_COURSE_BY_SLUG}/${slug}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching course:", error);
    return { success: false, message: "Failed to fetch course", error: error.message };
  }
};

export const startAssessment = async (assessmentId) => {
  try {
    const response = await api.get(`${GET_ASSESSMENT_START}/${assessmentId}/start`);
    return response.data;
  } catch (error) {
    console.error("Start Assessment Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      assessmentId: assessmentId
    });

    const customError = new Error(error.response?.data?.message || "Failed to start assessment");
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};

export const submitAnswer = async (attemptId, questionId, answer, timeSpent = 0, markForReview = false) => {
  try {
    const response = await api.post(`${SUBMIT_ASSESSMENT_ANSWER}/${attemptId}/answer`, {
      question_id: questionId,
      answer: answer,
      time_spent: timeSpent,
      mark_for_review: markForReview
    });
    return response.data;
  } catch (error) {
    console.error("Submit Answer Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      attemptId: attemptId,
      questionId: questionId,
      answer: answer
    });

    const customError = new Error(error.response?.data?.message || "Failed to submit answer");
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};

export const submitAssessmentFinal = async (attemptId) => {
  try {
    const response = await api.post(`${SUBMIT_ASSESSMENT_FINAL}/${attemptId}/submit`);
    return response.data;
  } catch (error) {
    console.error("Final Submit Assessment Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      attemptId: attemptId
    });

    const customError = new Error(error.response?.data?.message || "Failed to submit assessment");
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};

export const getMyResources = async () => {
  try {
    const response = await api.get(GET_MY_RESOURCES);
    return response.data;
  } catch (error) {
    console.error("Error fetching my resources:", error);
    return { success: false, message: "Failed to fetch my resources", error: error.message };
  }
};

export const getHydrationDashboard = async () => {
    try {
        const response = await api.get(GET_HYDRATION_DASHBOARD);
        return response.data;
    } catch (error) {
        console.error("Get Hydration Dashboard Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });

        const customError = new Error(error.response?.data?.message || "Failed to fetch hydration dashboard");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};

export const getHydrationSettings = async () => {
    try {
        const response = await api.get(GET_HYDRATION_SETTINGS);
        return response.data;
    } catch (error) {
        console.error("Get Hydration Settings Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });

        const customError = new Error(error.response?.data?.message || "Failed to fetch hydration settings");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};
export const updateHydrationSettings = async (settingsData) => {
    try {
        const response = await api.put(UPDATE_HYDRATION_SETTINGS, settingsData);
        return response.data;
    } catch (error) {
        console.error("Update Hydration Settings Error:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            settingsData: settingsData
        });

        const customError = new Error(error.response?.data?.message || "Failed to update hydration settings");
        customError.response = error.response;
        customError.status = error.response?.status;
        throw customError;
    }
};
export const getHydrationHistory = async (params = {}) => {
    try {
        const response = await api.get(GET_HYDRATION_HISTORY, { params });
        return response.data;
    } catch (error) {
        console.error("Get Hydration History Error:", error.response?.data || error.message);
        throw new Error(error.response?.data?.message || "Failed to fetch hydration history");
    }
};

export const getNotifications = async (status = null) => {
  try {
    let url = GET_NOTIFICATIONS;
    if (status !== null) {
      url = `${GET_NOTIFICATIONS}?status=${status}`;
    }
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return { 
      success: false, 
      message: "Failed to fetch notifications", 
      error: error.message 
    };
  }
};
export const getUnreadNotifications = async () => {
  try {
    const response = await api.get(GET_UNREAD_NOTIFICATIONS);
    return response.data;
  } catch (error) {
    console.error("Error fetching unread notifications:", error);
    return { 
      success: false, 
      message: "Failed to fetch unread notifications", 
      error: error.message 
    };
  }
};
export const getUnreadCount = async () => {
  try {
    const response = await api.get(GET_UNREAD_COUNT);
    return response.data;
  } catch (error) {
    console.error("Error fetching unread count:", error);
    return { 
      success: false, 
      message: "Failed to fetch unread count", 
      error: error.message,
      data: { count: 0 }
    };
  }
};
export const markNotificationAsRead = async (notificationId) => {
  try {
    const response = await api.patch(`/api/notifications/${notificationId}/read`);
    return response.data;
  } catch (error) {
    console.error("Mark Notification as Read Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      notificationId: notificationId
    });
    
    const customError = new Error(error.response?.data?.message || "Failed to mark notification as read");
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};

export const markAllNotificationsAsRead = async () => {
  try {
    const response = await api.patch(MARK_ALL_NOTIFICATIONS_READ);
    return response.data;
  } catch (error) {
    console.error("Mark All Notifications as Read Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    
    const customError = new Error(error.response?.data?.message || "Failed to mark all notifications as read");
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};
export const addHydrationLog = async (amount_ml, source = "glass", date = null) => {
  try {
    let formattedDate = date;
    if (!formattedDate) {
      const now = new Date();
      formattedDate = now.toISOString();
    }
    
    const payload = {
      amount_ml: amount_ml,
      source: source,
      date: formattedDate
    };
    
    const response = await api.post(HYDRATION_LOG, payload);
        return response.data;
    
  } catch (error) {
    console.error("=== API ERROR ===");
    console.error("Error message:", error.message);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);
    console.error("Error config:", error.config);
        return {
      success: false,
      message: error.response?.data?.message || error.message || "Failed to add hydration log",
      error: error.response?.data?.error || error.message,
      status: error.response?.status
    };
  }
};
export const getFinalAssessment = async (courseSlug) => {
  try {
    const response = await api.get(`${GET_FINAL_ASSESSMENT}/${courseSlug}`);
    return response.data;
  } catch (error) {
    console.error("Get Final Assessment Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      courseSlug: courseSlug
    });

    const customError = new Error(error.response?.data?.message || "Failed to fetch final assessment");
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};
export const getCertificateList = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(`${GET_CERTIFICATE_LIST}?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error("Get Certificate List Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      page: page,
      limit: limit
    });

    const customError = new Error(error.response?.data?.message || "Failed to fetch certificate list");
    customError.response = error.response;
    customError.status = error.response?.status;
    throw customError;
  }
};

export const getAllCourses = async () => {
  try {
    const response = await api.get(GET_ALL_COURSES);
    return response.data;
  } catch (error) {
    console.error("Error fetching courses:", error);
    return { success: false, message: "Failed to fetch courses", error: error.message };
  }
};

export const getCourseBySlug = async (slug) => {
  try {
    const response = await api.get(`${GET_COURSE_BY_SLUG}/${slug}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching course:", error);
    return { success: false, message: "Failed to fetch course", error: error.message };
  }
};
export const createCourseOrder = async (orderData) => {
  try {
    const response = await api.post(CREATE_COURSE_ORDER, orderData);
    return response.data;
  } catch (error) {
    console.error("Create Course Order Error:", error);
    throw error;
  }
};

export const verifyCoursePayment = async (paymentData) => {
  try {
    const response = await api.post(VERIFY_COURSE_PAYMENT, paymentData);
    return response.data;
  } catch (error) {
    console.error("Verify Course Payment Error:", error);
    throw error;
  }
};
export const validateCoupon = async (couponData) => {
  try {
    const response = await api.post(VALIDATE_COUPON, couponData);
    return response.data;
  } catch (error) {
    console.error("Validate Coupon Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      couponData: couponData
    });

    const customError = new Error(error.response?.data?.message || "Failed to validate coupon");
    customError.response = error.response;
    customError.status = error.response?.status;
    customError.data = error.response?.data;
    throw customError;
  }
};