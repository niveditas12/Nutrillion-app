import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ImageBackground,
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
import { getMyCourseBySlug } from '../apis/api';

const { width,height } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

export default function CourseModulesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
    
  const slug = params.courseSlug || params.slug || params.course_slug;
  const courseTitle = params.courseTitle || params.title;
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const [expandedModules, setExpandedModules] = useState({});
  const [courseProgress, setCourseProgress] = useState(0);

  useEffect(() => {
    console.log('🔄 useEffect triggered with slug:', slug);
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
      
      console.log(' Fetching course with slug:', slug);
      const response = await getMyCourseBySlug(slug);
      console.log(' API Response:', response);
      
      if (response && response.success === true && response.course) {
        setCourseData(response.course);
        
        const progressStats = response.course.progress_stats || {};
        setCourseProgress(progressStats.progress_percentage || 0);

        const initialExpanded = {};
        if (response.course.modules && response.course.modules.length > 0) {
          initialExpanded[response.course.modules[0].id] = true;
        }
        setExpandedModules(initialExpanded);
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
  };

  const handleAssessmentPress = (assessment) => {
    router.push({
      pathname: '/assessment',
      params: {
        assessmentId: assessment.id,
        assessmentTitle: assessment.title,
        moduleId: assessment.module_id,
        moduleTitle: assessment.module_title,
        courseId: courseData.id,
        courseTitle: courseData.title,
      }
    });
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

                  {hasAssessment && (
                    <View style={styles.assessmentSection}>
                      <View style={styles.assessmentDivider} />
                      {module.assessments.map((assessment) => (
                        <TouchableOpacity
                          key={assessment.id}
                          style={styles.assessmentRow}
                          onPress={() => handleAssessmentPress(assessment)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.assessmentLeft}>
                            <Feather name="award" size={18} color="#F59E0B" />
                            <Text style={styles.assessmentTitle} numberOfLines={1}>
                              {assessment.title}
                            </Text>
                          </View>
                          <View style={styles.assessmentRight}>
                            {assessment.user_progress?.is_passed ? (
                              <View style={styles.passedBadge}>
                                <Text style={styles.passedBadgeText}>✓ Passed</Text>
                              </View>
                            ) : assessment.user_progress?.status === 'in_progress' ? (
                              <View style={styles.inProgressBadge}>
                                <Text style={styles.inProgressBadgeText}>In Progress</Text>
                              </View>
                            ) : (
                              <View style={styles.startBadge}>
                                <Text style={styles.startBadgeText}>Start</Text>
                              </View>
                            )}
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })}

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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3F5F2",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
scrollContent: {
    paddingTop: STATUSBAR_HEIGHT + 70, 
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
  assessmentSection: {
    marginTop: 6,
  },
  assessmentDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 6,
  },
  assessmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 2,
  },
  assessmentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  assessmentTitle: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
    flex: 1,
  },
  assessmentRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  passedBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  passedBadgeText: {
    fontSize: 9,
    color: '#065F46',
    fontWeight: '600',
  },
  inProgressBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  inProgressBadgeText: {
    fontSize: 9,
    color: '#92400E',
    fontWeight: '600',
  },
  startBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  startBadgeText: {
    fontSize: 9,
    color: '#1E40AF',
    fontWeight: '600',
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
});