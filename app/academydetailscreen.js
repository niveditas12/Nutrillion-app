import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    Linking,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    Share,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import RazorpayCheckout from 'react-native-razorpay';
import { createCourseOrder, getCourseBySlug, validateCoupon } from "../apis/api";
import { getAuthData } from "../apis/storageService";
const { width, height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0;
  } else {
    return STATUSBAR_HEIGHT + 8;
  }
};

const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 60;
  } else {
    return STATUSBAR_HEIGHT + 70;
  }
};

// Format price in Indian Rupees
const formatIndianPrice = (amount) => {
    if (!amount) return '';
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return '';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0
    }).format(numAmount);
};

// Video Modal Component
const VideoModal = ({ visible, videoUrl, videoTitle, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);
  
  const player = useVideoPlayer(videoUrl, player => {
    player.loop = false;
    player.staysActiveInBackground = false;
    if (videoUrl) {
      player.play();
    }
  });

  useEffect(() => {
    if (!player) return;

    const subscription = player.addListener('statusChange', (status) => {
      if (status.status === 'readyToPlay' || status.status === 'loaded') {
        setIsLoading(false);
        setVideoError(false);
      } else if (status.status === 'error') {
        setVideoError(true);
        setIsLoading(false);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [player]);

  const handleClose = () => {
    if (player) {
      player.pause();
    }
    onClose();
  };

  const handleRetry = () => {
    setVideoError(false);
    setIsLoading(true);
    if (videoUrl && player) {
      player.load(videoUrl);
      player.play();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.videoModalOverlay}>
        <View style={styles.videoModalContainer}>
          <View style={styles.videoModalHeader}>
            <Text style={styles.videoModalTitle} numberOfLines={1}>
              {videoTitle || 'Video Preview'}
            </Text>
            <TouchableOpacity onPress={handleClose} style={styles.videoModalClose}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.videoPlayerContainer}>
            <VideoView
              style={styles.videoPlayer}
              player={player}
              allowsFullscreen={true}
              contentFit="contain"
              nativeControls={true}
            />

            {isLoading && (
              <View style={styles.videoLoadingOverlay}>
                <ActivityIndicator size="large" color="#22C58B" />
                <Text style={styles.videoLoadingText}>Loading video...</Text>
              </View>
            )}

            {videoError && (
              <View style={styles.videoErrorOverlay}>
                <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                <Text style={styles.videoErrorText}>Failed to load video</Text>
                <TouchableOpacity style={styles.videoRetryButton} onPress={handleRetry}>
                  <Text style={styles.videoRetryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

// Share Modal Component
const ShareModal = ({ visible, onClose, courseUrl }) => {
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this course: ${courseUrl}`,
        url: courseUrl,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(courseUrl)}`;
    Linking.openURL(url);
  };

  const handleEmail = () => {
    const url = `mailto:?subject=Check out this course&body=${encodeURIComponent(courseUrl)}`;
    Linking.openURL(url);
  };

  const handleCopy = async () => {
    try {
      await Share.share({
        message: courseUrl,
      });
    } catch (error) {
      console.error('Error copying:', error);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.shareModalOverlay}>
        <View style={styles.shareModalContainer}>
          <View style={styles.shareModalHeader}>
            <Text style={styles.shareModalTitle}>Share this course</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#1F2937" />
            </TouchableOpacity>
          </View>

          <View style={styles.shareModalBody}>
            <View style={styles.shareLinkContainer}>
              <Text style={styles.shareLinkText} numberOfLines={1}>
                {courseUrl}
              </Text>
              <TouchableOpacity style={styles.shareCopyButton} onPress={handleCopy}>
                <Text style={styles.shareCopyText}>Share</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.shareButtonsRow}>
              <TouchableOpacity style={styles.shareIconButton} onPress={handleWhatsApp}>
                <Ionicons name="logo-whatsapp" size={28} color="#25D366" />
                <Text style={styles.shareIconLabel}>WhatsApp</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.shareIconButton} onPress={handleEmail}>
                <Ionicons name="mail-outline" size={28} color="#EA4335" />
                <Text style={styles.shareIconLabel}>Email</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.shareIconButton} onPress={handleShare}>
                <Ionicons name="share-social-outline" size={28} color="#1F2937" />
                <Text style={styles.shareIconLabel}>More</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default function CourseDetailScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams();
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedModule, setExpandedModule] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  // Video modal states
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState('');
  const [selectedVideoTitle, setSelectedVideoTitle] = useState('');

  // Coupon states
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [couponData, setCouponData] = useState(null);

  useEffect(() => {
    if (slug) {
      fetchCourse();
    }
  }, [slug]);

  const fetchCourse = async () => {
    try {
      setLoading(true);
      const response = await getCourseBySlug(slug);
      
      if (response && response.success) {
        setCourse(response.course);
        setError(null);
      } else {
        setError(response?.message || "Course not found");
      }
    } catch (err) {
      console.error("Error fetching course:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  // Get effective price
  const getEffectivePrice = () => {
    if (!course) return 0;
    const price = parseFloat(course.price) || 0;
    const discountedPrice = parseFloat(course.discounted_price) || 0;
    const earlyBirdPrice = parseFloat(course.early_bird_price) || 0;
    
    if (earlyBirdPrice > 0) {
      return earlyBirdPrice;
    }
    if (discountedPrice > 0 && discountedPrice < price) {
      return discountedPrice;
    }
    return price;
  };

  // Get original price
  const getOriginalPrice = () => {
    if (!course) return 0;
    return parseFloat(course.price) || 0;
  };

  // Calculate final price with coupon
  const getFinalPrice = () => {
    if (!course) return null;
    let basePrice = getEffectivePrice();
    
    if (couponApplied && couponData) {
      if (couponData.final_amount !== undefined && couponData.final_amount !== null) {
        return couponData.final_amount;
      } else if (couponData.discount_type === 'percentage') {
        const discountAmount = (basePrice * (couponData.discount_value / 100));
        return basePrice - discountAmount;
      } else if (couponData.discount_type === 'fixed') {
        return basePrice - couponData.discount_value;
      }
    }
    return basePrice;
  };

  const getFinalPriceFormatted = () => {
    const finalPrice = getFinalPrice();
    if (finalPrice === null) return '';
    return formatIndianPrice(finalPrice);
  };

  // Handle coupon application
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    setIsApplyingCoupon(true);
    setCouponError('');
    setCouponMessage('');

    try {
      const requestBody = {
        code: couponCode.trim().toUpperCase(),
        amount: getEffectivePrice(),
        type: "course",
        item_id: course.id
      };

      const response = await validateCoupon(requestBody);
    
      if (response.success === true && response.valid === true) {
        const couponInfo = response.coupon;
        setCouponApplied(true);
        setCouponData(couponInfo);
        setCouponError('');
        setCouponMessage(response.message || 'Coupon applied successfully!');
        setShowCouponInput(false);
      } else {
        setCouponError(response.message || 'Invalid coupon code');
        setCouponApplied(false);
        setCouponData(null);
      }
    } catch (error) {
      console.error("Coupon validation error:", error);
      
      if (error.response?.status === 404) {
        setCouponError('Coupon code not found');
      } else if (error.response?.status === 400) {
        setCouponError(error.response?.data?.message || 'Invalid coupon code');
      } else if (error.response?.status === 410) {
        setCouponError('This coupon has expired');
      } else {
        setCouponError(error.message || 'Failed to apply coupon. Please try again.');
      }
      
      setCouponApplied(false);
      setCouponData(null);
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponApplied(false);
    setCouponCode('');
    setCouponMessage('');
    setCouponError('');
    setCouponData(null);
  };
// In your CourseDetailScreen.js, update the processPayment function

// In CourseDetailScreen.js - Complete processPayment function

const processPayment = async () => {
  console.log("🚀🚀🚀 processPayment STARTED 🚀🚀🚀");
  
  if (isProcessingPayment) {
    console.log("⏳ Payment already processing, skipping");
    return;
  }
  
  try {
    setIsProcessingPayment(true);
    
    // Get user data from storage
    const userData = await getAuthData();
    console.log("👤 User Data:", JSON.stringify(userData, null, 2));
    
    const userName = userData?.user?.name || userData?.name || "User";
    const userEmail = userData?.user?.email || userData?.email || "user@example.com";
    const userPhone = userData?.user?.phone || userData?.phone || "";
    const token = userData?.token;
    
    console.log("📋 User Info:", { userName, userEmail, userPhone, token: token ? '✅' : '❌' });
    
    if (!token) {
      Alert.alert(
        "Login Required",
        "Please login to purchase this course.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Login", onPress: () => router.push("/login") }
        ]
      );
      setIsProcessingPayment(false);
      return;
    }
    
    const finalPrice = getFinalPrice();
    
    // Re-validate coupon before creating order
    if (couponApplied && couponCode) {
      console.log("🔄 Re-validating coupon before order creation...");
      try {
        const revalidateResponse = await validateCoupon({
          code: couponCode.trim().toUpperCase(),
          amount: getEffectivePrice(),
          type: "course",
          item_id: course.id
        });
        
        if (!revalidateResponse.success || !revalidateResponse.valid) {
          Alert.alert(
            "Coupon Issue",
            revalidateResponse.message || "The coupon is no longer valid. Please try again.",
            [{ text: "OK", onPress: () => {
              setCouponApplied(false);
              setCouponData(null);
              setCouponCode('');
            }}]
          );
          setIsProcessingPayment(false);
          return;
        }
        
        console.log("✅ Coupon re-validated successfully");
      } catch (revalidateError) {
        console.error("❌ Coupon re-validation failed:", revalidateError);
        Alert.alert(
          "Coupon Error",
          "Unable to validate coupon. Please try again without the coupon.",
          [{ text: "OK" }]
        );
        setIsProcessingPayment(false);
        return;
      }
    }
    
    // Create order with course_ids as array
    const orderData = {
      course_ids: [course.id],
      coupon_code: couponApplied ? couponCode : "",
      name: userName,
      email: userEmail
    };
    
    console.log("📦 Creating order:", JSON.stringify(orderData, null, 2));
    
    const orderResponse = await createCourseOrder(orderData);
    console.log("📦 Order Response:", JSON.stringify(orderResponse, null, 2));
    
    if (orderResponse.success === false) {
      Alert.alert(
        "Already Purchased",
        orderResponse.message || "You already own this course",
        [{ text: "OK" }]
      );
      setIsProcessingPayment(false);
      return;
    }

    if (!orderResponse.order) {
      Alert.alert("Error", "Failed to create order. Please try again.");
      setIsProcessingPayment(false);
      return;
    }

    const order = orderResponse.order;
    console.log("✅ Order created:", order.id);
    console.log("✅ Razorpay Order ID:", order.razorpay_order_id);
    console.log("✅ Amount:", order.amount);
    
    // Razorpay options for mobile
    const options = {
      key: order.razorpay_key,
      amount: order.amount,
      currency: order.currency || "INR",
      name: "Nutrillion Academy",
      description: course.title,
      order_id: order.razorpay_order_id,
      prefill: {
        name: userName,
        email: userEmail,
        contact: userPhone || '9999999999'
      },
      theme: { color: '#1ea76b' },
      modal: {
        ondismiss: function() {
          console.log("🔴 Razorpay dismissed");
          setIsProcessingPayment(false);
        }
      }
    };

    console.log("💰 Opening Razorpay with options:", JSON.stringify(options, null, 2));
    
    // Open Razorpay Checkout (Mobile)
    RazorpayCheckout.open(options)
      .then(async (data) => {
        console.log("✅ Payment Success:", JSON.stringify(data, null, 2));
        
        try {
          const verifyData = {
            razorpay_order_id: data.razorpay_order_id,
            razorpay_payment_id: data.razorpay_payment_id,
            razorpay_signature: data.razorpay_signature,
            order_id: order.id
          };
          
          console.log("📦 Verifying payment:", JSON.stringify(verifyData, null, 2));
          
          const verifyResponse = await verifyCoursePayment(verifyData);
          console.log("✅ Verify Response:", JSON.stringify(verifyResponse, null, 2));
          
          if (verifyResponse.status || verifyResponse.success) {
            Alert.alert(
              "Payment Successful 🎉",
              "You have successfully purchased the course!",
              [{ text: "OK", onPress: () => router.back() }]
            );
          } else {
            Alert.alert("Payment Failed", "Payment verification failed. Please contact support.");
          }
        } catch (verifyError) {
          console.error("❌ Verification error:", verifyError);
          Alert.alert("Error", "Payment verification failed. Please contact support.");
        }
      })
      .catch((error) => {
        console.error("❌ Razorpay error:", error);
        console.log("❌ Error code:", error.code);
        console.log("❌ Error description:", error.description);
        console.log("❌ Error message:", error.message);
        
        if (error.code === 'PAYMENT_CANCELLED') {
          Alert.alert("Payment Cancelled", "You cancelled the payment.");
        } else {
          Alert.alert("Payment Failed", error.description || error.message || "Something went wrong. Please try again.");
        }
      })
      .finally(() => {
        console.log("🏁 Payment process completed");
        setIsProcessingPayment(false);
      });

  } catch (error) {
    console.error("❌ Payment error:", error);
    console.log("❌ Error details:", JSON.stringify(error, null, 2));
    
    const errorMessage = error?.response?.data?.message || error?.message || "";
    
    if (errorMessage.includes("already own") || errorMessage.includes("already purchased")) {
      Alert.alert("Already Purchased", errorMessage);
    } else if (error.response?.status === 400) {
      // Specific handling for coupon issues
      if (errorMessage.includes("coupon") || errorMessage.includes("Coupon")) {
        Alert.alert(
          "Coupon Error",
          errorMessage + "\n\nPlease try again without the coupon.",
          [
            { 
              text: "Remove Coupon", 
              onPress: () => {
                handleRemoveCoupon();
                // Retry without coupon after a moment
                setTimeout(() => processPayment(), 500);
              }
            },
            { text: "Cancel", style: "cancel" }
          ]
        );
        setIsProcessingPayment(false);
        return;
      }
      Alert.alert("Error", errorMessage || "Something went wrong. Please try again.");
    } else {
      Alert.alert("Payment Failed", errorMessage || "Something went wrong. Please try again.");
    }
    setIsProcessingPayment(false);
  }
};
  // Handle Buy Now
  const handleBuyNow = async () => {
    console.log("🛒 Buy Now clicked!");
    console.log("📋 Course:", course?.title);
    
    if (!course) {
      Alert.alert("Error", "Course data not available");
      return;
    }
    
    const userData = await getAuthData();
    const token = userData?.token;
    console.log("🔑 Token:", token ? '✅ Present' : '❌ Missing');
    
    if (!token) {
      Alert.alert(
        "Login Required",
        "Please login to purchase this course.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Login", onPress: () => router.push("/login") }
        ]
      );
      return;
    }
    
    const finalPrice = getFinalPrice();
    const priceDisplay = formatIndianPrice(finalPrice);
    console.log("💰 Final Price:", finalPrice, "Display:", priceDisplay);
    console.log("🎫 Coupon Applied:", couponApplied, couponCode);
    
    Alert.alert(
      'Confirm Purchase',
      `You are about to purchase "${course.title}" for ${priceDisplay}\n\n${
        couponApplied ? `Coupon ${couponCode} applied!` : ''
      }`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Pay Now', 
          onPress: () => {
            console.log("✅ User confirmed, calling processPayment...");
            processPayment();
          }
        }
      ]
    );
  };

  const handlePlayVideo = (videoUrl, videoTitle) => {
    if (videoUrl) {
      setSelectedVideoUrl(videoUrl);
      setSelectedVideoTitle(videoTitle || 'Video Preview');
      setVideoModalVisible(true);
    }
  };

  const handleCloseVideo = () => {
    setVideoModalVisible(false);
    setSelectedVideoUrl('');
    setSelectedVideoTitle('');
  };

  const toggleModule = (moduleId) => {
    if (expandedModule === moduleId) {
      setExpandedModule(null);
    } else {
      setExpandedModule(moduleId);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Ionicons key={i} name="star" size={14} color="#F59E0B" />);
    }
    if (hasHalfStar) {
      stars.push(<Ionicons key="half" name="star-half" size={14} color="#F59E0B" />);
    }
    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Ionicons key={`empty-${i}`} name="star-outline" size={14} color="#D1D5DB" />);
    }
    return stars;
  };

  const formatDuration = (minutes) => {
    if (!minutes || minutes <= 0) return null;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0 && mins > 0) {
      return `${hours}h ${mins}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else if (mins > 0) {
      return `${mins}m`;
    }
    return null;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1ea76b" />
          <Text style={styles.loadingText}>Loading course...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !course) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorText}>Failed to load course</Text>
          <Text style={styles.errorSubText}>{error || "Course not found"}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchCourse}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Calculate prices
  const originalPrice = getOriginalPrice();
  const effectivePrice = getEffectivePrice();
  const hasDiscount = effectivePrice < originalPrice;
  const discountPercentage = hasDiscount ? Math.round(((originalPrice - effectivePrice) / originalPrice) * 100) : 0;
  const earlyBirdPrice = parseFloat(course.early_bird_price) || 0;
  const hasEarlyBird = earlyBirdPrice > 0 && earlyBirdPrice < originalPrice;
  const isComingSoon = course.is_coming_soon_status === true;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {course.title.length > 25 ? course.title.substring(0, 25) + '...' : course.title}
          </Text>
          <TouchableOpacity onPress={() => setShowShareModal(true)} style={styles.shareButton}>
            <Ionicons name="share-outline" size={22} color="#1F2937" />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Hero Section */}
          <View style={styles.heroSection}>
            <TouchableOpacity 
              activeOpacity={0.9}
              onPress={() => course.intro_video_url && handlePlayVideo(course.intro_video_url, course.title)}
            >
              <Image
                source={{ uri: course.image_url_full || course.image_url }}
                style={styles.heroImage}
              />
              {course.intro_video_url && (
                <View style={styles.playButtonOverlay}>
                  <View style={styles.playButtonLarge}>
                    <Ionicons name="play" size={32} color="#1DBB93" />
                  </View>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.heroContent}>
              <Text style={styles.courseTitle}>{course.title}</Text>
              <Text style={styles.courseSubtitle}>{course.short_description}</Text>

              <View style={styles.metaRow}>
                {course.is_bestseller && (
                  <View style={styles.bestsellerBadge}>
                    <Ionicons name="ribbon-outline" size={12} color="#fff" />
                    <Text style={styles.badgeTextSmall}>Bestseller</Text>
                  </View>
                )}
                <View style={styles.ratingContainer}>
                  {renderStars(parseFloat(course.rating) || 0)}
                  <Text style={styles.ratingText}>{course.rating_display || course.rating}</Text>
                  <Text style={styles.ratingCount}>({course.total_ratings || 0})</Text>
                </View>
              </View>

              <Text style={styles.studentCount}>
                {course.students_enrolled || 0} students enrolled
              </Text>

              <View style={styles.instructorRow}>
                <Image
                  source={{ uri: course.instructor?.profile_image }}
                  style={styles.instructorAvatar}
                />
                <Text style={styles.instructorName}>
                  Created by {course.instructor_name}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoItem}>
                  <Ionicons name="time-outline" size={14} color="#6B7280" />
                  <Text style={styles.infoText}>
                    Last updated {new Date(course.last_updated).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Ionicons name="language-outline" size={14} color="#6B7280" />
                  <Text style={styles.infoText}>{course.language}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* What You'll Learn */}
          {course.what_you_learn && course.what_you_learn.length > 0 && (
            <View style={styles.learnSection}>
              <Text style={styles.sectionTitle}>What you'll learn</Text>
              <View style={styles.learnList}>
                {course.what_you_learn.map((item, index) => (
                  <View key={index} style={styles.learnItem}>
                    <Ionicons name="checkmark-circle" size={18} color="#1ea76b" />
                    <Text style={styles.learnText}>{item.replace(/\r/g, '')}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Course Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>Course Description</Text>
            <View style={styles.divider} />
            <Text style={styles.descriptionText}>
              {course.long_description}
            </Text>
          </View>

          {/* Course Includes */}
          {course.includes && course.includes.length > 0 && (
            <View style={styles.includesSection}>
              <Text style={styles.sectionTitle}>This course includes</Text>
              <View style={styles.includesList}>
                {course.includes.map((item, index) => (
                  <View key={index} style={styles.includeItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#1ea76b" />
                    <Text style={styles.includeText}>
                      {item.title ? item.title.replace(/\r/g, '') : ''}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Course Syllabus */}
          {course.modules && course.modules.length > 0 && (
            <View style={styles.syllabusSection}>
              <View style={styles.syllabusHeader}>
                <Text style={styles.sectionTitle}>Course Syllabus</Text>
                <TouchableOpacity 
                  onPress={() => {
                    if (expandedModule === 'all') {
                      setExpandedModule(null);
                    } else {
                      setExpandedModule('all');
                    }
                  }}
                >
                  <Text style={styles.expandAllText}>
                    {expandedModule === 'all' ? 'Collapse all' : 'Expand all'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.syllabusStats}>
                <Text style={styles.syllabusStatsText}>
                  {course.modules.length} Modules • {course.statistics?.total_lectures || 0} Lessons
                  {course.statistics?.total_duration && ` • ${course.statistics.total_duration}`}
                </Text>
              </View>

              {course.modules.map((module) => (
                <View key={module.id} style={styles.moduleCard}>
                  <TouchableOpacity
                    style={styles.moduleHeader}
                    onPress={() => toggleModule(module.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.moduleHeaderLeft}>
                      <Text style={styles.moduleTitle}>{module.title}</Text>
                    </View>
                    <View style={styles.moduleHeaderRight}>
                      <Text style={styles.moduleStats}>
                        {module.lectures_count} lessons
                        {module.duration_minutes > 0 && ` • ${formatDuration(module.duration_minutes)}`}
                      </Text>
                      <Ionicons
                        name={expandedModule === module.id || expandedModule === 'all' ? "chevron-up" : "chevron-down"}
                        size={20}
                        color="#6B7280"
                      />
                    </View>
                  </TouchableOpacity>

                  {(expandedModule === module.id || expandedModule === 'all') && 
                   module.data_videos_attachment && module.data_videos_attachment.length > 0 && (
                    <View style={styles.moduleContent}>
                      {module.data_videos_attachment.map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          style={styles.lectureItem}
                          onPress={() => {
                            if (item.type === 'video' && item.file_url) {
                              handlePlayVideo(item.file_url, item.title);
                            }
                          }}
                          activeOpacity={0.7}
                        >
                          <View style={styles.lectureLeft}>
                            <Ionicons
                              name={item.type === 'video' ? "play-circle" : "document-text"}
                              size={18}
                              color={item.type === 'video' ? "#1ea76b" : "#6B7280"}
                            />
                            <Text style={styles.lectureTitle} numberOfLines={2}>
                              {item.title}
                            </Text>
                          </View>
                          <Text style={styles.lectureDuration}>
                            {item.duration_formatted || item.file_size_formatted || ''}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Instructor Section */}
          {course.instructor && (
            <View style={styles.instructorSection}>
              <Text style={styles.sectionTitle}>Meet Your Instructor</Text>
              <View style={styles.divider} />
              
              <View style={styles.instructorCard}>
                <Image
                  source={{ uri: course.instructor.profile_image }}
                  style={styles.instructorProfileImage}
                />
                <View style={styles.instructorInfo}>
                  <Text style={styles.instructorFullName}>
                    {course.instructor.name} {course.instructor.credentials && `(${course.instructor.credentials})`}
                  </Text>
                  <Text style={styles.instructorTitle}>
                    {course.instructor.title}
                  </Text>
                  <View style={styles.instructorStats}>
                    <View style={styles.instructorStat}>
                      <Ionicons name="star" size={12} color="#F59E0B" />
                      <Text style={styles.instructorStatText}>
                        {course.instructor.rating || '4.9'} Instructor Rating
                      </Text>
                    </View>
                    <View style={styles.instructorStat}>
                      <Ionicons name="people" size={12} color="#6B7280" />
                      <Text style={styles.instructorStatText}>
                        {course.instructor.total_students || 0} Students
                      </Text>
                    </View>
                    <View style={styles.instructorStat}>
                      <Ionicons name="book" size={12} color="#6B7280" />
                      <Text style={styles.instructorStatText}>
                        {course.instructor.total_courses || 0} Courses
                      </Text>
                    </View>
                  </View>
                  {course.instructor.bio && (
                    <Text style={styles.instructorBio} numberOfLines={2}>
                      {course.instructor.bio}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          )}

          <View style={{ height: 120 }} />
        </ScrollView>

     {/* Floating Button Container - Dynamic height based on coupon */}
<View style={[
  styles.floatingButtonContainer,
  { height: (couponApplied || showCouponInput) ? 160 : 100 }
]}>
  <View style={styles.floatingLeftContent}>
    <Text style={styles.floatingSubtitle}>
      Get instant access to all {course.video_lectures || 10} modules
    </Text>
    <View style={styles.priceContainer}>
      {isComingSoon ? (
        <Text style={styles.comingSoonPrice}>Coming Soon</Text>
      ) : couponApplied && couponData ? (
        <>
          <Text style={styles.priceText}>
            {getFinalPriceFormatted()}
          </Text>
          <Text style={styles.originalPriceText}>
            {formatIndianPrice(originalPrice)}
          </Text>
          <Text style={styles.discountBadge}>
            {couponData.discount_type === 'percentage' 
              ? `${couponData.discount_value}% Off`
              : `₹${couponData.discount_value} Off`}
          </Text>
        </>
      ) : (
        <>
          {hasEarlyBird ? (
            <>
              <Text style={styles.priceText}>
                {formatIndianPrice(effectivePrice)}
              </Text>
              <Text style={styles.originalPriceText}>
                {formatIndianPrice(originalPrice)}
              </Text>
              {discountPercentage > 0 && (
                <Text style={styles.discountBadge}>
                  {discountPercentage}% Off
                </Text>
              )}
            </>
          ) : hasDiscount ? (
            <>
              <Text style={styles.priceText}>
                {formatIndianPrice(effectivePrice)}
              </Text>
              <Text style={styles.originalPriceText}>
                {formatIndianPrice(originalPrice)}
              </Text>
              {discountPercentage > 0 && (
                <Text style={styles.discountBadge}>
                  {discountPercentage}% Off
                </Text>
              )}
            </>
          ) : (
            <Text style={styles.priceText}>
              {formatIndianPrice(originalPrice)}
            </Text>
          )}
        </>
      )}
    </View>
  </View>

  <TouchableOpacity
    style={[
      styles.buyButton,
      (isComingSoon || isProcessingPayment) && styles.buyButtonDisabled
    ]}
    onPress={handleBuyNow}
    disabled={isComingSoon || isProcessingPayment}
  >
    <Text style={styles.buyButtonText}>
      {isProcessingPayment ? 'Processing...' : 
        isComingSoon ? 'Coming Soon' : 'Buy Now'}
    </Text>
  </TouchableOpacity>
</View>

{/* Coupon Section - Above Buy Button */}
{!isComingSoon && (
  <View style={[
    styles.couponSection,
    { bottom: (couponApplied || showCouponInput) ? 160 : 100 }
  ]}>
    {couponApplied && couponData ? (
      <View style={styles.couponAppliedContainer}>
        <View style={styles.couponAppliedLeft}>
          <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
          <Text style={styles.couponAppliedText}>Coupon Applied</Text>
          <Text style={styles.couponCodeDisplay}>({couponCode})</Text>
          <Text style={styles.couponDiscountDisplay}>
            {couponData.discount_type === 'percentage' 
              ? `${couponData.discount_value}% off` 
              : `₹${couponData.discount_value} off`}
          </Text>
        </View>
        <TouchableOpacity onPress={handleRemoveCoupon}>
          <Text style={styles.couponRemoveText}>Remove</Text>
        </TouchableOpacity>
      </View>
    ) : (
      <>
        <TouchableOpacity
          style={styles.couponToggleButton}
          onPress={() => setShowCouponInput(!showCouponInput)}
        >
          <Text style={styles.couponToggleText}>
            Have a Coupon Code?
          </Text>
          <Ionicons
            name={showCouponInput ? "chevron-up" : "chevron-down"}
            size={16}
            color="#6B7280"
          />
        </TouchableOpacity>

        {showCouponInput && (
          <View style={styles.couponInputContainer}>
            <View style={styles.couponInputRow}>
              <TextInput
                style={styles.couponInput}
                placeholder="Enter coupon code"
                placeholderTextColor="#9CA3AF"
                value={couponCode}
                onChangeText={(text) => {
                  setCouponCode(text);
                  setCouponError('');
                }}
                editable={!isApplyingCoupon}
                autoCapitalize="characters"
              />
              <TouchableOpacity
                style={[styles.couponApplyButton, isApplyingCoupon && styles.couponApplyDisabled]}
                onPress={handleApplyCoupon}
                disabled={isApplyingCoupon}
              >
                <Text style={styles.couponApplyText}>
                  {isApplyingCoupon ? 'Applying...' : 'Apply'}
                </Text>
              </TouchableOpacity>
            </View>
            {couponError && (
              <Text style={styles.couponErrorText}>{couponError}</Text>
            )}
            {couponMessage && (
              <Text style={styles.couponMessageText}>{couponMessage}</Text>
            )}
          </View>
        )}
      </>
    )}
  </View>
)}

        {/* Coupon Section - Above Buy Button */}
        {!isComingSoon && (
          <View style={styles.couponSection}>
            {couponApplied && couponData ? (
              <View style={styles.couponAppliedContainer}>
                <View style={styles.couponAppliedLeft}>
                  <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
                  <Text style={styles.couponAppliedText}>Coupon Applied</Text>
                  <Text style={styles.couponCodeDisplay}>({couponCode})</Text>
                  <Text style={styles.couponDiscountDisplay}>
                    {couponData.discount_type === 'percentage' 
                      ? `${couponData.discount_value}% off` 
                      : `₹${couponData.discount_value} off`}
                  </Text>
                </View>
                <TouchableOpacity onPress={handleRemoveCoupon}>
                  <Text style={styles.couponRemoveText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.couponToggleButton}
                  onPress={() => setShowCouponInput(!showCouponInput)}
                >
                  <Text style={styles.couponToggleText}>
                    Have a Coupon Code?
                  </Text>
                  <Ionicons
                    name={showCouponInput ? "chevron-up" : "chevron-down"}
                    size={16}
                    color="#6B7280"
                  />
                </TouchableOpacity>

                {showCouponInput && (
                  <View style={styles.couponInputContainer}>
                    <View style={styles.couponInputRow}>
                      <TextInput
                        style={styles.couponInput}
                        placeholder="Enter coupon code"
                        placeholderTextColor="#9CA3AF"
                        value={couponCode}
                        onChangeText={(text) => {
                          setCouponCode(text);
                          setCouponError('');
                        }}
                        editable={!isApplyingCoupon}
                        autoCapitalize="characters"
                      />
                      <TouchableOpacity
                        style={[styles.couponApplyButton, isApplyingCoupon && styles.couponApplyDisabled]}
                        onPress={handleApplyCoupon}
                        disabled={isApplyingCoupon}
                      >
                        <Text style={styles.couponApplyText}>
                          {isApplyingCoupon ? 'Applying...' : 'Apply'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    {couponError && (
                      <Text style={styles.couponErrorText}>{couponError}</Text>
                    )}
                    {couponMessage && (
                      <Text style={styles.couponMessageText}>{couponMessage}</Text>
                    )}
                  </View>
                )}
              </>
            )}
          </View>
        )}

        {/* Video Modal */}
        <VideoModal
          visible={videoModalVisible}
          videoUrl={selectedVideoUrl}
          videoTitle={selectedVideoTitle}
          onClose={handleCloseVideo}
        />

        {/* Share Modal */}
        <ShareModal
          visible={showShareModal}
          onClose={() => setShowShareModal(false)}
          courseUrl={`https://web.nutrillion.one/course/${course.slug}`}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#ffff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7F8',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7F8',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 12,
  },
  errorSubText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#1ea76b',
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: getHeaderPaddingTop(),
    paddingBottom: 12,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    zIndex: 10,
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#f7faf8",
    justifyContent: "center",
    alignItems: "center",
  },
  shareButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#f7faf8",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    textAlign: "center",
    marginHorizontal: 8,
  },
  scrollContent: {
    paddingTop: 0,
    paddingBottom: 30,
  },
  heroSection: {
    backgroundColor: '#1F2937',
    paddingBottom: 16,
  },
  heroImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#374151',
  },
  playButtonOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  playButtonLarge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  heroContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 12,
  },
  courseTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 8,
  },
  courseSubtitle: {
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 20,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  bestsellerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#374151',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  badgeTextSmall: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 4,
  },
  ratingCount: {
    color: '#9CA3AF',
    fontSize: 12,
    marginLeft: 2,
  },
  studentCount: {
    color: '#9CA3AF',
    fontSize: 13,
    marginBottom: 8,
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  instructorAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  instructorName: {
    color: '#D1D5DB',
    fontSize: 13,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  learnSection: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  learnList: {
    gap: 10,
  },
  learnItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  learnText: {
    flex: 1,
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  descriptionSection: {
    backgroundColor: '#FFF',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 20,
    marginBottom: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22,
  },
  includesSection: {
    backgroundColor: '#FFF',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 20,
    marginBottom: 8,
  },
  includesList: {
    gap: 8,
  },
  includeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  includeText: {
    flex: 1,
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  syllabusSection: {
    backgroundColor: '#FFF',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 20,
    marginBottom: 8,
  },
  syllabusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  expandAllText: {
    fontSize: 13,
    color: '#1ea76b',
    fontWeight: '500',
  },
  syllabusStats: {
    marginBottom: 12,
  },
  syllabusStatsText: {
    fontSize: 12,
    color: '#6B7280',
  },
  moduleCard: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden',
  },
  moduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
  },
  moduleHeaderLeft: {
    flex: 1,
    marginRight: 8,
  },
  moduleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  moduleHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moduleStats: {
    fontSize: 12,
    color: '#6B7280',
  },
  moduleContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFF',
  },
  lectureItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lectureLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  lectureTitle: {
    fontSize: 13,
    color: '#4B5563',
    flex: 1,
  },
  lectureDuration: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 8,
  },
  instructorSection: {
    backgroundColor: '#FFF',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 20,
    marginBottom: 8,
  },
  instructorCard: {
    flexDirection: 'row',
    gap: 16,
  },
  instructorProfileImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  instructorInfo: {
    flex: 1,
  },
  instructorFullName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  instructorTitle: {
    fontSize: 13,
    color: '#1ea76b',
    fontWeight: '500',
    marginTop: 2,
  },
  instructorStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 6,
  },
  instructorStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  instructorStatText: {
    fontSize: 12,
    color: '#6B7280',
  },
  instructorBio: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 20,
    marginTop: 6,
  },
floatingButtonContainer: {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  // height will be set dynamically
  backgroundColor: '#FFF',
  paddingHorizontal: HORIZONTAL_PADDING,
  paddingVertical: 18,
  borderTopWidth: 1,
  borderTopColor: '#E5E7EB',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: -2 },
  shadowOpacity: 0.05,
  shadowRadius: 4,
  elevation: 5,
},
  floatingLeftContent: {
    flex: 1,
    marginRight: 10,
  },
  floatingSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
    fontWeight: '400',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  priceText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1ea76b',
  },
  originalPriceText: {
    fontSize: 13,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    fontSize: 11,
    fontWeight: '600',
    color: '#EF4444',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  comingSoonPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  buyButton: {
    backgroundColor: '#1ea76b',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  buyButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  buyButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 15,
  },
  couponSection: {
  position: 'absolute',
  left: 0,
  right: 0,
  backgroundColor: '#FFF',
  paddingHorizontal: HORIZONTAL_PADDING,
  paddingVertical: 6,
  borderTopColor: '#E5E7EB',
  // bottom will be set dynamically in the component
},
  couponToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  couponToggleText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  couponInputContainer: {
    marginTop: 4,
  },
  couponInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  couponInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 13,
    color: '#1F2937',
    height: 38,
  },
  couponApplyButton: {
    backgroundColor: '#1ea76b',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    justifyContent: 'center',
    height: 38,
  },
  couponApplyDisabled: {
    opacity: 0.5,
  },
  couponApplyText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 13,
  },
  couponErrorText: {
    color: '#EF4444',
    fontSize: 11,
    marginTop: 4,
  },
  couponMessageText: {
    color: '#16A34A',
    fontSize: 11,
    marginTop: 4,
  },
  couponAppliedContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  couponAppliedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  couponAppliedText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#16A34A',
  },
  couponCodeDisplay: {
    fontSize: 11,
    color: '#6B7280',
  },
  couponDiscountDisplay: {
    fontSize: 11,
    color: '#16A34A',
    fontWeight: '600',
  },
  couponRemoveText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '500',
  },
  videoModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoModalContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  videoModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
    zIndex: 10,
  },
  videoModalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    flex: 1,
    marginRight: 10,
  },
  videoModalClose: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  videoPlayerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  videoLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  videoLoadingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 14,
  },
  videoErrorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  videoErrorText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  videoRetryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#22C58B',
    borderRadius: 8,
  },
  videoRetryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  shareModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareModalContainer: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  shareModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  shareModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  shareModalBody: {
    gap: 16,
  },
  shareLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  shareLinkText: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#4B5563',
  },
  shareCopyButton: {
    backgroundColor: '#1ea76b',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  shareCopyText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 13,
  },
  shareButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  shareIconButton: {
    alignItems: 'center',
    gap: 4,
  },
  shareIconLabel: {
    fontSize: 12,
    color: '#4B5563',
    marginTop: 4,
  },
});