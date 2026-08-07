import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ScreenCapture from 'expo-screen-capture';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ImageBackground,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { getFinalAssessment, getMyCourseBySlug } from '../apis/api';

const { width,height } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 50; // iPhone: 100px gap (header ke neeche)
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};
export default function CourseModulesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [isNavigating, setIsNavigating] = useState(false);

  const slug = params.courseSlug || params.slug || params.course_slug;
  const courseTitle = params.courseTitle || params.title;
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const [expandedModules, setExpandedModules] = useState({});
  const [courseProgress, setCourseProgress] = useState(0);
  const [finalAssessment, setFinalAssessment] = useState(null);
  const [loadingFinalAssessment, setLoadingFinalAssessment] = useState(false);
  const [showFinalAssessmentModal, setShowFinalAssessmentModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'web') {
        ScreenCapture.preventScreenCaptureAsync()
          .then(() => console.log(' Screenshot prevention activated'))
          .catch(err => console.warn(' Screen capture error:', err.message));
      }
      
      return () => {
        if (Platform.OS !== 'web') {
          ScreenCapture.allowScreenCaptureAsync()
            .then(() => console.log(' Screenshot prevention deactivated'))
            .catch(err => console.warn('Screen capture error:', err.message));
        }
      };
    }, [])
  );

  useEffect(() => {
    if (slug) {
      fetchCourseData();
    } else {
      console.error(' No slug provided in params:', params);
      setError('No course slug provided');
      setLoading(false);
      setTimeout(() => {
        router.back();
      }, 2000);
    }
  }, [slug]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      setError(null);
            const response = await getMyCourseBySlug(slug);
      
      if (response && response.success === true && response.course) {
        setCourseData(response.course);
        
        const progressStats = response.course.progress_stats || {};
        setCourseProgress(progressStats.progress_percentage || 0);

        const initialExpanded = {};
        if (response.course.modules && response.course.modules.length > 0) {
          initialExpanded[response.course.modules[0].id] = true;
        }
        setExpandedModules(initialExpanded);
        fetchFinalAssessment();
      } else {
        console.error('API returned error:', response);
        setError(response?.message || 'Failed to fetch course data');
      }
    } catch (err) {
      console.error('Error fetching course:', err);
      setError(err.message || 'Failed to fetch course data');
    } finally {
      setLoading(false);
    }
  };

  const fetchFinalAssessment = async () => {
    try {
      setLoadingFinalAssessment(true);
      const response = await getFinalAssessment(slug);
      
      if (response.success && response.data && response.data.length > 0) {
        setFinalAssessment(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching final assessment:', error);
    } finally {
      setLoadingFinalAssessment(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const toggleModule = (moduleId) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

 const handleVideoPress = (video, moduleIndex, moduleTitle, courseData) => {
  if (isNavigating) return;
  setIsNavigating(true);
  
  const module = courseData.modules[moduleIndex];
  let finalAssessmentId = null;
  
  if (module?.assessments && module.assessments.length > 0) {
    finalAssessmentId = module.assessments[0].id;
  }
  
  if (!finalAssessmentId && courseData.assessments && courseData.assessments.length > 0) {
    const courseAssessment = courseData.assessments.find(a => a.module_id === module?.id);
    if (courseAssessment) {
      finalAssessmentId = courseAssessment.id;
    }
  }
    router.push({
    pathname: '/coursemoduledetails',
    params: {
      videoId: video.id,
      videoTitle: video.title,
      videoUrl: video.file_url || '',
      videoDescription: video.description || '',
      moduleTitle: moduleTitle,
      moduleDescription: module?.description || '',
      courseTitle: courseData?.title || '',
      courseSlug: slug,
      resumePosition: video.progress?.resume_position || 0,
      progressPercentage: video.progress?.progress_percentage || 0,
      moduleIndex: moduleIndex,
      assessmentId: finalAssessmentId,
      courseData: JSON.stringify(courseData),
      selectedVideoIndex: module.videos.indexOf(video),
    }
  });

  setTimeout(() => {
    setIsNavigating(false);
  }, 500);
};
const handleAssessmentPress = (assessment) => {
  if (isNavigating) return;
  setIsNavigating(true);
  
  const module = courseData.modules.find(m => m.id === assessment.module_id);
  const firstVideo = module?.videos?.[0] || null;
  const moduleIndex = courseData.modules.findIndex(m => m.id === assessment.module_id);
  
  router.push({
    pathname: '/coursemoduledetails',
    params: {
      assessmentId: assessment.id,
      assessmentTitle: assessment.title,
      moduleId: assessment.module_id,
      moduleTitle: assessment.module_title,
      courseId: courseData.id,
      courseTitle: courseData.title,
      passingScore: assessment.passing_score,
      totalQuestions: assessment.total_questions,
      timeLimit: assessment.time_limit_minutes,
      showAssessment: 'true',
      videoId: firstVideo?.id || '',
      videoTitle: firstVideo?.title || '',
      videoUrl: firstVideo?.file_url || '',
      videoDescription: firstVideo?.description || '',
      moduleDescription: module?.description || '',
      courseSlug: slug,
      resumePosition: 0,
      progressPercentage: 0,
      moduleIndex: moduleIndex,
      courseData: JSON.stringify(courseData),
      selectedVideoIndex: 0,
    }
  });

  setTimeout(() => {
    setIsNavigating(false);
  }, 500);
};


  const handleFinalAssessmentPress = () => {
    if (!finalAssessment) {
      Alert.alert('No Assessment', 'Final assessment is not available for this course.');
      return;
    }
    setShowFinalAssessmentModal(true);
  };

 const handleStartFinalAssessment = () => {
  if (isNavigating) return;
  if (!finalAssessment) return;
  
  setIsNavigating(true);
  setShowFinalAssessmentModal(false);
  
  router.push({
    pathname: '/quizscreen',
    params: {
      assessmentId: finalAssessment.id,
      moduleTitle: 'Final Assessment',
      courseTitle: courseData?.title || 'Course',
      moduleIndex: 'final',
      isFinalAssessment: 'true',
      assessmentTitle: finalAssessment.title || 'Final Assessment',
      courseId: courseData?.id,
      passingScore: finalAssessment.passing_score,
      totalQuestions: finalAssessment.total_questions,
      timeLimit: finalAssessment.time_limit_minutes,
      courseSlug: slug
    }
  });

  setTimeout(() => {
    setIsNavigating(false);
  }, 500);
};

  const getVideoStatus = (video) => {
    if (video.progress) {
      if (video.progress.is_completed) return 'completed';
      if (video.progress.progress_percentage > 0) return 'in-progress';
    }
    return 'not-started';
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed':
        return <Ionicons name="checkmark-circle" size={18} color="#10B981" />;
      case 'in-progress':
        return <Ionicons name="time-outline" size={18} color="#F59E0B" />;
      default:
        return <Ionicons name="play-circle-outline" size={18} color="#9CA3AF" />;
    }
  };

  const getFinalAssessmentStatus = () => {
    if (!finalAssessment) return null;
    
    const userProgress = finalAssessment.user_progress || {};
    if (userProgress.is_passed) return 'passed';
    if (userProgress.is_completed) return 'failed';
    if (userProgress.status === 'in_progress') return 'in-progress';
    return 'not-started';
  };

  const getFinalAssessmentStatusText = () => {
    const status = getFinalAssessmentStatus();
    switch(status) {
      case 'passed': return 'Passed';
      case 'failed': return 'Failed';
      case 'in-progress': return 'In Progress';
      default: return ' Not Started';
    }
  };

  const getFinalAssessmentStatusColor = () => {
    const status = getFinalAssessmentStatus();
    switch(status) {
      case 'passed': return '#10B981';
      case 'failed': return '#EF4444';
      case 'in-progress': return '#F59E0B';
      default: return '#6B7280';
    }
  };

  const getModalStatusColor = () => {
    const status = getFinalAssessmentStatus();
    switch(status) {
      case 'passed': return '#10B981';
      case 'failed': return '#EF4444';
      case 'in-progress': return '#F59E0B';
      default: return '#8B5CF6';
    }
  };

  const getModalStatusText = () => {
    const status = getFinalAssessmentStatus();
    switch(status) {
      case 'passed': return '✅ Passed';
      case 'failed': return 'Failed';
      case 'in-progress': return ' In Progress';
      default: return ' Not Started';
    }
  };

  const getModalButtonText = () => {
    const status = getFinalAssessmentStatus();
    switch(status) {
      case 'passed': return 'Completed ';
      case 'failed': return 'Retry Assessment';
      case 'in-progress': return 'Continue Assessment';
      default: return 'Start Assessment';
    }
  };

  const isModalButtonDisabled = () => {
    const status = getFinalAssessmentStatus();
    return status === 'passed';
  };

  const getModalIcon = () => {
    const status = getFinalAssessmentStatus();
    switch(status) {
      case 'passed': return <Ionicons name="checkmark-circle" size={24} color="#10B981" />;
      case 'failed': return <Feather name="alert-circle" size={24} color="#EF4444" />;
      case 'in-progress': return <Ionicons name="time" size={24} color="#F59E0B" />;
      default: return <Feather name="file-text" size={24} color="#8B5CF6" />;
    }
  };

  const renderFinalAssessmentModal = () => {
    if (!showFinalAssessmentModal || !finalAssessment) return null;

    const userProgress = finalAssessment.user_progress || {};
    const isPassed = userProgress.is_passed || false;
    const isCompleted = userProgress.is_completed || userProgress.is_passed || userProgress.status === 'completed';
    const isInProgress = userProgress.status === 'in_progress';

    return (
      <Modal
        visible={showFinalAssessmentModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowFinalAssessmentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Close Button */}
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowFinalAssessmentModal(false)}
            >
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>

            {/* Header */}
            <View style={styles.modalHeader}>
              <View style={[styles.modalIconContainer, { backgroundColor: getModalStatusColor() + '20' }]}>
                {getModalIcon()}
              </View>
              <View style={styles.modalHeaderContent}>
                <Text style={styles.modalTitle}>Final Assessment</Text>
                <Text style={styles.modalSubtitle}>{courseData?.title || 'Course'}</Text>
              </View>
            </View>

            {/* Assessment Details */}
            <View style={styles.modalDetails}>
              <View style={styles.modalStatsGrid}>
                <View style={[styles.modalStatItem, styles.modalStatBlue]}>
                  <Text style={styles.modalStatLabel}>Total Questions</Text>
                  <Text style={styles.modalStatValue}>{finalAssessment.total_questions || 0}</Text>
                </View>
                <View style={[styles.modalStatItem, styles.modalStatGreen]}>
                  <Text style={styles.modalStatLabel}>Passing Score</Text>
                  <Text style={styles.modalStatValue}>{finalAssessment.passing_score || 0}%</Text>
                </View>
                <View style={[styles.modalStatItem, styles.modalStatYellow]}>
                  <Text style={styles.modalStatLabel}>Time Limit</Text>
                  <Text style={styles.modalStatValue}>{finalAssessment.time_limit_minutes || 0} min</Text>
                </View>
                <View style={[styles.modalStatItem, { backgroundColor: getModalStatusColor() + '15' }]}>
                  <Text style={styles.modalStatLabel}>Status</Text>
                  <Text style={[styles.modalStatValue, { color: getModalStatusColor() }]}>
                    {getModalStatusText()}
                  </Text>
                </View>
              </View>

              {/* Score Display */}
              {isCompleted && userProgress.score !== undefined && userProgress.score !== null && (
                <View style={[styles.modalScoreContainer, isPassed ? styles.modalScorePassed : styles.modalScoreFailed]}>
                  <Text style={styles.modalScoreLabel}>Your Score</Text>
                  <Text style={[styles.modalScoreValue, isPassed ? styles.modalScorePassedText : styles.modalScoreFailedText]}>
                    {userProgress.score} / {finalAssessment.total_questions || 0}
                  </Text>
                  <Text style={[styles.modalScoreStatus, isPassed ? styles.modalScorePassedText : styles.modalScoreFailedText]}>
                    {isPassed ? ' Passed!' : ' Failed'}
                  </Text>
                </View>
              )}

              {/* Retry Message for Failed */}
              {isCompleted && !isPassed && (
                <View style={styles.modalRetryContainer}>
                  <Text style={styles.modalRetryText}>
                    You didn't pass this assessment. You can try again!
                  </Text>
                </View>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.modalActions}>
              {isPassed ? (
                <TouchableOpacity 
                  style={[styles.modalButton, styles.modalButtonCompleted]}
                  onPress={() => setShowFinalAssessmentModal(false)}
                >
                  <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                  <Text style={styles.modalButtonText}>Completed </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={handleStartFinalAssessment}
                >
                  <Feather name="play" size={18} color="#FFF" />
                  <Text style={styles.modalButtonText}>{getModalButtonText()}</Text>
                </TouchableOpacity>
              )}

              {!isPassed && (
                <TouchableOpacity 
                  style={styles.modalButtonCancel}
                  onPress={() => setShowFinalAssessmentModal(false)}
                >
                  <Text style={styles.modalButtonCancelText}>Cancel</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1ea76b" />
          <Text style={styles.loadingText}>Loading course...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !courseData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorText}>Failed to load course</Text>
          <Text style={styles.errorSubText}>{error || 'Course not found'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchCourseData}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const progressStats = courseData.progress_stats || {};
  const totalVideos = progressStats.total_videos || 0;
  const completedVideos = progressStats.completed_videos || 0;
  const totalModules = courseData.modules?.length || 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="chevron-back" size={22} color="#1F3C32" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Course Modules</Text>
        </View>
        
        <View style={styles.headerRight}>
          <View style={styles.placeholderButton} />
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <ImageBackground
          source={{ uri: courseData.image_url }}
          style={styles.banner}
          imageStyle={styles.bannerImage}
        >
          <View style={styles.overlay} />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {courseProgress === 100 ? 'Completed' : courseProgress > 0 ? 'In Progress' : 'Not Started'}
            </Text>
          </View>
          <Text style={styles.courseTitle}>{courseData.title}</Text>
        </ImageBackground>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Course Progress</Text>
            <Text style={styles.progressPercent}>{courseProgress}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${courseProgress}%` }]} />
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <MaterialCommunityIcons name="layers-outline" size={16} color="#2FAE67" />
              <View>
                <Text style={styles.statLabel}>Modules</Text>
                <Text style={styles.statValue}>{totalModules}</Text>
              </View>
            </View>
            <View style={styles.stat}>
              <Ionicons name="time-outline" size={16} color="#9AA2A0" />
              <View>
                <Text style={styles.statLabel}>Videos</Text>
                <Text style={styles.statValue}>{totalVideos}</Text>
              </View>
            </View>
            <View style={styles.stat}>
              <Feather name="file-text" size={15} color="#9AA2A0" />
              <View>
                <Text style={styles.statLabel}>Completed</Text>
                <Text style={styles.statValue}>{completedVideos}/{totalVideos}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Modules</Text>
          <Text style={styles.smallText}>{totalModules} Modules</Text>
        </View>

        {courseData.modules && courseData.modules.map((module, index) => {
          const isExpanded = expandedModules[module.id];
          const videos = module.videos || [];
          const moduleProgress = module.stats?.progress_percentage || 0;
          const hasAssessment = module.assessments && module.assessments.length > 0;

          return (
            <View key={module.id} style={styles.moduleCard}>
              <TouchableOpacity 
                style={styles.moduleTopRow}
                onPress={() => toggleModule(module.id)}
                activeOpacity={0.7}
              >
                <View style={styles.moduleCheckCircle}>
                  {moduleProgress === 100 ? (
                    <Ionicons name="checkmark" size={20} color="#18A76F" />
                  ) : moduleProgress > 0 ? (
                    <Ionicons name="time-outline" size={20} color="#F59E0B" />
                  ) : (
                    <Text style={styles.moduleNumber}>{index + 1}</Text>
                  )}
                </View>

                <View style={styles.moduleContent}>
                  <View style={styles.moduleTitleRow}>
                    <Text style={styles.moduleTitle} numberOfLines={1}>
                      {module.title}
                    </Text>
                    {hasAssessment && (
                      <View style={styles.assessmentBadge}>
                        <Text style={styles.assessmentBadgeText}>Quiz</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.moduleInfoRow}>
                    <View style={styles.moduleInfoItem}>
                      <Ionicons name="play-circle-outline" size={13} color="#9B9B9B" />
                      <Text style={styles.moduleInfoText}>
                        {videos.length} Lessons
                      </Text>
                    </View>
                    {moduleProgress > 0 && (
                      <View style={styles.moduleInfoItem}>
                        <Text style={styles.moduleProgressText}>
                          {moduleProgress}% complete
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <Ionicons 
                  name={isExpanded ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color="#8E8E8E" 
                />
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.videoList}>
                  {videos.map((video, videoIndex) => {
                    const status = getVideoStatus(video);
                    const hasFile = video.file_url && video.file_url.length > 0;
                    
                    return (
                      <TouchableOpacity
                        key={video.id}
                        style={styles.videoRow}
                        onPress={() => {
                          if (hasFile) {
                            handleVideoPress(video, index, module.title, courseData);
                          } else {
                            Alert.alert('No Video', 'This lesson does not have a video file.');
                          }
                        }}
                        activeOpacity={0.6}
                      >
                        <View style={styles.videoLeft}>
                          {getStatusIcon(status)}
                          <Text 
                            style={[
                              styles.videoText,
                              status === 'completed' && styles.videoCompleted,
                              status === 'in-progress' && styles.videoInProgress,
                            ]}
                            numberOfLines={2}
                          >
                            {video.title}
                          </Text>
                        </View>
                        <View style={styles.videoRight}>
                          {video.progress?.progress_percentage > 0 && video.progress?.progress_percentage < 100 && (
                            <Text style={styles.videoProgressText}>
                              {video.progress.progress_percentage}%
                            </Text>
                          )}
                          {!hasFile && (
                            <View style={styles.fileBadge}>
                              <Feather name="file" size={10} color="#6B7280" />
                              <Text style={styles.fileBadgeText}>No Video</Text>
                            </View>
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}

        {/* Final Assessment Section */}
        <View style={styles.finalAssessmentCard}>
          <TouchableOpacity 
            style={styles.finalAssessmentButton}
            onPress={handleFinalAssessmentPress}
            activeOpacity={0.7}
          >
            <View style={styles.finalAssessmentHeader}>
              <View style={styles.finalAssessmentIconContainer}>
                <Feather name="award" size={22} color="#1ea76b" />
              </View>
              <View style={styles.finalAssessmentContent}>
                <Text style={styles.finalAssessmentTitle}>Final Assessment</Text>
                <Text style={styles.finalAssessmentSubtitle}>
                  {finalAssessment ? 'Complete to finish the course' : 'Final Assessment Not Yet Available'}
                </Text>
              </View>
            </View>
         
          </TouchableOpacity>
        </View>

        {courseData.instructor && (
          <View style={styles.instructorCard}>
            <View style={styles.profileSection}>
              <Image
                source={{ uri: courseData.instructor.profile_image || 'https://i.pravatar.cc/200?img=47' }}
                style={styles.avatar}
              />
              <View style={styles.instructorInfo}>
                <Text style={styles.smallHeading}>INSTRUCTOR</Text>
                <Text style={styles.name}>{courseData.instructor.name}</Text>
                <Text style={styles.exp}>{courseData.instructor.credentials}</Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Final Assessment Modal */}
      {renderFinalAssessmentModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ... your existing styles (keep them exactly as they are)
  container: {
    flex: 1,
    backgroundColor: '#F4F7F6',
    position: 'relative', 
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F7F6',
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
    backgroundColor: '#F4F7F6',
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
    position: 'absolute',
    top: 0, 
    left: 0, 
    right: 0, 
    zIndex: 10, 
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: STATUSBAR_HEIGHT + 8, 
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    width: 34, 
    height: 34, 
    borderRadius: 17, 
    backgroundColor: "#F3F5F2",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#20352C",
  },
  headerRight: {
    width: 34, 
  },
  placeholderButton: {
    width: 34,
    height: 34, 
  },
  scrollContent: {
    paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
    paddingBottom: 30,
  },

  banner: {
    height: 180,
    justifyContent: "space-between",
    padding: 14,
    marginBottom: 0,
  },
  bannerImage: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#1ea76b",
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 6,
  },
  badgeText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  courseTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
    marginBottom: 4,
  },
  progressCard: {
    backgroundColor: "#fff",
    marginHorizontal: 14,
    marginTop: -16,
    borderRadius: 18,
    padding: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#20352C",
  },
  progressPercent: {
    color: "#25B663",
    fontWeight: "700",
    fontSize: 16,
  },
  progressBar: {
    height: 6,
    borderRadius: 4,
    backgroundColor: "#ECEEEB",
    overflow: "hidden",
    marginBottom: 12,
  },
  progressFill: {
    height: 6,
    backgroundColor: "#28B567",
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    width: "30%",
  },
  statLabel: {
    color: "#9AA2A0",
    fontSize: 11,
    marginLeft: 4,
  },
  statValue: {
    color: "#5D6562",
    fontWeight: "600",
    fontSize: 11,
    marginLeft: 6,
  },
  sectionHeader: {
    marginHorizontal: HORIZONTAL_PADDING,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: '700',
    fontSize: 17,
    color: '#1F2937',
  },
  smallText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '500',
  },
  moduleCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  moduleTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  moduleCheckCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#DDF6F0",
    justifyContent: "center",
    alignItems: "center",
  },
  moduleNumber: {
    fontSize: 14,
    fontWeight: "700",
    color: "#18A76F",
  },
  moduleContent: {
    flex: 1,
    marginHorizontal: 10,
  },
  moduleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moduleTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#21342C",
    flex: 1,
  },
  assessmentBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  assessmentBadgeText: {
    fontSize: 8,
    color: '#2563EB',
    fontWeight: '700',
  },
  moduleInfoRow: {
    flexDirection: "row",
    marginTop: 4,
  },
  moduleInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
  },
  moduleInfoText: {
    color: "#8D9593",
    marginLeft: 3,
    fontSize: 12,
  },
  moduleProgressText: {
    color: "#F59E0B",
    fontSize: 11,
    fontWeight: '600',
  },
  videoList: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  videoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  videoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  videoText: {
    fontSize: 13,
    color: '#374151',
    flex: 1,
    fontWeight: '500',
  },
  videoCompleted: {
    color: '#10B981',
  },
  videoInProgress: {
    color: '#F59E0B',
  },
  videoRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  videoProgressText: {
    fontSize: 11,
    color: '#F59E0B',
    fontWeight: '600',
  },
  fileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
  },
  fileBadgeText: {
    fontSize: 9,
    color: '#6B7280',
    fontWeight: '500',
  },
  finalAssessmentCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginHorizontal: HORIZONTAL_PADDING,
    marginTop: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E5F0EB',
    overflow: 'hidden',
  },
  finalAssessmentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#F8FAF9',
  },
  finalAssessmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  finalAssessmentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5EE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  finalAssessmentContent: {
    flex: 1,
  },
  finalAssessmentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  finalAssessmentSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  finalAssessmentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  finalAssessmentStatusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  finalAssessmentUnavailable: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  instructorCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginHorizontal: HORIZONTAL_PADDING,
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginBottom: 10,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  instructorInfo: {
    flex: 1,
  },
  smallHeading: {
    fontSize: 9,
    color: "#B0B0B0",
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  name: {
    fontSize: 15,
    color: "#333",
    fontWeight: "700",
    marginTop: 2,
  },
  exp: {
    color: "#999",
    fontSize: 11,
    marginTop: 1,
  },
  bottomSpacer: {
    height: 16,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 24,
    width: width - 40,
    maxWidth: 400,
    position: 'relative',
  },
  modalCloseButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
    padding: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  modalIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalHeaderContent: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  modalDetails: {
    marginBottom: 20,
  },
  modalStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  modalStatItem: {
    flex: 1,
    minWidth: '45%',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalStatBlue: {
    backgroundColor: '#EFF6FF',
  },
  modalStatGreen: {
    backgroundColor: '#ECFDF5',
  },
  modalStatYellow: {
    backgroundColor: '#FEF3C7',
  },
  modalStatLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
  },
  modalStatValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  modalScoreContainer: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  modalScorePassed: {
    backgroundColor: '#ECFDF5',
  },
  modalScoreFailed: {
    backgroundColor: '#FEF2F2',
  },
  modalScoreLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  modalScoreValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  modalScorePassedText: {
    color: '#10B981',
  },
  modalScoreFailedText: {
    color: '#EF4444',
  },
  modalScoreStatus: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  modalRetryContainer: {
    backgroundColor: '#FFF7ED',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  modalRetryText: {
    fontSize: 13,
    color: '#9A3412',
    textAlign: 'center',
  },
  modalActions: {
    gap: 10,
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  modalButtonPrimary: {
    backgroundColor: '#8B5CF6',
  },
  modalButtonCompleted: {
    backgroundColor: '#10B981',
  },
  modalButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  modalButtonCancel: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modalButtonCancelText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },
});