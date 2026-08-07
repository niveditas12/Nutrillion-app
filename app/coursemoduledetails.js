import { AntDesign } from "@expo/vector-icons";
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ScreenCapture from 'expo-screen-capture';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Clipboard,
  Dimensions,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import RenderHTML from 'react-native-render-html';
import { enableFreeze, enableScreens, Screen } from 'react-native-screens';
import Icon from "react-native-vector-icons/Feather";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { updateVideoProgress } from "../apis/api";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const { height } = Dimensions.get("window");
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

enableScreens();
enableFreeze();

export default function CourseModuleDetails() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const videoRef = useRef(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingVideo, setIsLoadingVideo] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isControlsVisible, setIsControlsVisible] = useState(true);
  const [controlsTimeout, setControlsTimeout] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);

  const videoId = params.videoId;
  const videoTitle = params.videoTitle || 'Video';
  const videoUrl = params.videoUrl || '';
  const videoDescription = params.videoDescription || '';
  const moduleTitle = params.moduleTitle || '';
  const moduleDescription = params.moduleDescription || '';
  const courseTitle = params.courseTitle || '';
  const resumePosition = parseFloat(params.resumePosition) || 0;
  const progressPercentage = parseFloat(params.progressPercentage) || 0;
  const moduleIndex = parseInt(params.moduleIndex) || 0;
  const assessmentId = params.assessmentId;
  const courseDataParam = params.courseData;
  const selectedVideoIndex = parseInt(params.selectedVideoIndex) || 0;

  let courseData = null;
  try {
    if (courseDataParam && typeof courseDataParam === 'string') {
      courseData = JSON.parse(courseDataParam);
    }
  } catch (e) {
    console.error('Failed to parse course data:', e);
  }

  const [currentModuleIdx, setCurrentModuleIdx] = useState(moduleIndex);
  const [currentVideoIdx, setCurrentVideoIdx] = useState(selectedVideoIndex);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'web') {
        ScreenCapture.preventScreenCaptureAsync()
          .then(() => console.log(' Screenshot prevention activated on CourseModuleDetails'))
          .catch(err => console.warn(' Screen capture error:', err.message));
      }
      
      return () => {
        if (Platform.OS !== 'web') {
          ScreenCapture.allowScreenCaptureAsync()
            .then(() => console.log(' Screenshot prevention deactivated on CourseModuleDetails'))
            .catch(err => console.warn(' Screen capture error:', err.message));
        }
      };
    }, [])
  );

  const player = useVideoPlayer(videoUrl, player => {
    player.loop = false;
    player.staysActiveInBackground = false;
    player.showNowPlayingNotification = false;
    if (resumePosition > 0 && progressPercentage < 100) {
      player.currentTime = resumePosition;
    }
    player.play();
    setIsPlaying(true);
  });

  useEffect(() => {
    if (!player) return;

    const subscription = player.addListener('statusChange', (status) => {
      if (status.status === 'readyToPlay' || status.status === 'loaded') {
        setIsLoadingVideo(false);
        setVideoError(false);
      } else if (status.status === 'error') {
        setVideoError(true);
        setIsLoadingVideo(false);
      }
      setIsPlaying(status.status === 'playing');
    });

    return () => {
      subscription.remove();
    };
  }, [player]);

  useEffect(() => {
    if (!player) return;

    const interval = setInterval(() => {
      if (player) {
        const currentTime = player.currentTime;
        const duration = player.duration;
        if (duration > 0) {
          const progressPercent = (currentTime / duration) * 100;
          setProgress(Math.min(progressPercent, 100));
          setCurrentTime(currentTime);
          setDuration(duration);
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, [player]);

  useEffect(() => {
    let timeout;
    if (isLoadingVideo) {
      timeout = setTimeout(() => {
        if (isLoadingVideo) {
          setVideoError(true);
          setIsLoadingVideo(false);
          Alert.alert('Error', 'Video took too long to load. Please check your connection.');
        }
      }, 30000);
    }
    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [isLoadingVideo]);

  useEffect(() => {
    return () => {
      if (progress > 0 && videoId) {
        saveProgress(progress, currentTime);
      }
    };
  }, []);

  const handleBack = () => {
    if (progress > 0 && videoId) {
      saveProgress(progress, currentTime);
    }
    router.back();
  };

  const saveProgress = async (progressPercentage, watchTime) => {
    if (isUpdatingProgress || !videoId) return;

    try {
      setIsUpdatingProgress(true);
      const progressData = {
        progress_percentage: Math.round(progressPercentage),
        watch_time_seconds: Math.round(watchTime),
        is_completed: progressPercentage >= 95
      };

      await updateVideoProgress(videoId, progressData);
    } catch (error) {
      console.error('Failed to save progress:', error);
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  const toggleControls = () => {
    setIsControlsVisible(!isControlsVisible);
    if (!isControlsVisible) {
      if (controlsTimeout) {
        clearTimeout(controlsTimeout);
        setControlsTimeout(null);
      }
      const timeout = setTimeout(() => {
        setIsControlsVisible(false);
      }, 3000);
      setControlsTimeout(timeout);
    }
  };

  const handleVideoTap = () => {
    toggleControls();
  };

  const handlePlayPause = () => {
    if (!videoError && player) {
      if (isPlaying) {
        player.pause();
      } else {
        player.play();
      }
      setIsPlaying(!isPlaying);
      
      if (!isControlsVisible) {
        setIsControlsVisible(true);
        if (controlsTimeout) {
          clearTimeout(controlsTimeout);
          setControlsTimeout(null);
        }
        const timeout = setTimeout(() => {
          setIsControlsVisible(false);
        }, 3000);
        setControlsTimeout(timeout);
      }
    }
  };

  const handleLoad = () => {
    setIsLoadingVideo(false);
    setVideoError(false);
    if (resumePosition > 0 && progressPercentage < 100) {
      player.currentTime = resumePosition;
    }
  };

  const handleError = (error) => {
    console.error('Video error details:', error);
    setVideoError(true);
    setIsLoadingVideo(false);
    Alert.alert('Error', 'Failed to load video. Please try again.');
  };

  const handleEnd = () => {
    if (progress > 90) {
      saveProgress(100, duration);
    }
  };

  const handleSeek = (event) => {
    const { locationX } = event.nativeEvent;
    const progressWidth = SCREEN_WIDTH - 32;
    const percent = Math.max(0, Math.min(1, locationX / progressWidth));
    if (player && duration > 0 && !videoError) {
      const seekTime = percent * duration;
      player.currentTime = seekTime;
      setProgress(percent * 100);
      setCurrentTime(seekTime);
    }
  };

  const toggleMute = () => {
    if (player) {
      player.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleSpeedChange = () => {
    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    const newSpeed = speeds[nextIndex];
    if (player) {
      player.rate = newSpeed;
    }
    setPlaybackSpeed(newSpeed);
  };

  const handleSkipForward = () => {
    if (player && duration > 0) {
      const newTime = Math.min(currentTime + 10, duration);
      player.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleSkipBackward = () => {
    if (player) {
      const newTime = Math.max(currentTime - 10, 0);
      player.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (videoRef.current) {
        await videoRef.current.enterFullscreen();
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  const formatTime = (time) => {
    if (!time || isNaN(time) || time === Infinity || time === -Infinity) return '0:00';
    if (time < 0) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const openModal = () => setModalVisible(true);
  const closeModal = () => setModalVisible(false);

  const handleRetry = () => {
    setVideoError(false);
    setIsLoadingVideo(true);
    if (videoUrl && player) {
      player.load(videoUrl);
      player.play();
    }
  };

  const getShareMessage = () => {
    let cleanDescription = '';
    if (videoDescription) {
      cleanDescription = videoDescription
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 200);
    }

    let message = ` ${videoTitle || 'Lesson'}`;
    message += `\n\n Course: ${courseData?.title || courseTitle || 'Course'}`;
    message += `\n Module: ${moduleTitle || 'Module'}`;

    if (cleanDescription) {
      message += `\n\n ${cleanDescription}`;
    }

    message += `\n\n nutrillionapp://lesson/${videoId || 'course'}`;

    return message;
  };

  const shareOnWeb = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${videoTitle || 'Lesson'} - Nutrillion`,
          text: getShareMessage(),
        });
        Alert.alert('Success', 'Lesson shared successfully!');
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Web share error:', error);
          await copyToClipboard();
        }
      }
    } else {
      await copyToClipboard();
    }
  };

  const shareOnMobile = async () => {
    try {
      const shareOptions = {
        message: getShareMessage(),
        title: `${videoTitle || 'Lesson'} - Nutrillion`,
      };

      if (Platform.OS === 'ios') {
        shareOptions.url = `nutrillionapp://lesson/${videoId || 'course'}`;
      }

      const result = await Share.share(shareOptions);

      if (result.action === Share.sharedAction) {
        Alert.alert('Success', 'Lesson shared successfully!');
      }
    } catch (error) {
      console.error('Mobile share error:', error);
      if (error.message && !error.message.includes('dismissed')) {
        await copyToClipboard();
      }
    }
  };

  const handleShareLesson = async () => {
    closeModal();
    try {
      if (Platform.OS === 'web') {
        await shareOnWeb();
      } else {
        await shareOnMobile();
      }
    } catch (error) {
      console.error('Share error:', error);
      Alert.alert(
        'Share Error',
        'Unable to share. Would you like to copy the details instead?',
        [
          { text: 'Copy', onPress: copyToClipboard },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };

  const copyToClipboard = async () => {
    closeModal();
    try {
      const message = getShareMessage();
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(message);
      } else {
        await Clipboard.setString(message);
      }
      Alert.alert('Copied!', 'Lesson details copied to clipboard!');
    } catch (error) {
      console.error('Copy error:', error);
      Alert.alert(
        'Lesson Details',
        getShareMessage(),
        [{ text: 'OK' }]
      );
    }
  };

  const navigateToQuiz = () => {
    if (isNavigating) return;
    closeModal();
    if (!assessmentId) {
      Alert.alert('No Quiz Available', 'This module does not have a quiz.');
      return;
    }
    setIsNavigating(true);
    router.push({
      pathname: '/quizscreen',
      params: {
        assessmentId: assessmentId,
        moduleTitle: moduleTitle,
        courseTitle: courseTitle,
        moduleIndex: moduleIndex,
      }
    });
    setTimeout(() => {
      setIsNavigating(false);
    }, 500);
  };

  const navigateToMyCourses = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    closeModal();
    router.push({
      pathname: '/coursemodule',
      params: {
        courseId: courseData?.id || params.courseId || '',
        courseSlug: courseData?.slug || params.courseSlug || '',
        courseTitle: courseData?.title || params.courseTitle || ''
      }
    });
    setTimeout(() => {
      setIsNavigating(false);
    }, 500);
  };

  const navigateToVideo = (moduleIdx, videoIdx) => {
    if (isNavigating) return;
    if (!courseData) return;

    const module = courseData.modules[moduleIdx];
    if (!module) return;

    const video = module.videos[videoIdx];
    if (!video || !video.file_url) return;

    setIsNavigating(true);

    if (progress > 0 && videoId) {
      saveProgress(progress, currentTime);
    }

    let assessmentIdForVideo = null;
    if (module.assessments && module.assessments.length > 0) {
      assessmentIdForVideo = module.assessments[0].id;
    }
    if (!assessmentIdForVideo && courseData.assessments && courseData.assessments.length > 0) {
      const courseAssessment = courseData.assessments.find(a => a.module_id === module.id);
      if (courseAssessment) {
        assessmentIdForVideo = courseAssessment.id;
      }
    }

    router.replace({
      pathname: '/coursemoduledetails',
      params: {
        videoId: video.id,
        videoTitle: video.title,
        videoUrl: video.file_url || '',
        videoDescription: video.description || '',
        moduleTitle: module.title,
        moduleDescription: module.description || '',
        courseTitle: courseData.title,
        courseSlug: courseData.slug,
        resumePosition: video.progress?.resume_position || 0,
        progressPercentage: video.progress?.progress_percentage || 0,
        moduleIndex: moduleIdx,
        assessmentId: assessmentIdForVideo,
        courseData: JSON.stringify(courseData),
        selectedVideoIndex: videoIdx,
      }
    });

    setTimeout(() => {
      setIsNavigating(false);
    }, 500);
  };

  const goToPrevVideo = () => {
    if (isNavigating) return;
    if (!courseData) return;

    const modules = courseData.modules;
    let prevModuleIdx = currentModuleIdx;
    let prevVideoIdx = currentVideoIdx - 1;

    if (prevVideoIdx < 0) {
      prevModuleIdx = currentModuleIdx - 1;
      if (prevModuleIdx < 0) {
        Alert.alert('No Previous Lesson', 'You are at the first lesson of the course.');
        return;
      }
      const prevModule = modules[prevModuleIdx];
      if (!prevModule || !prevModule.videos || prevModule.videos.length === 0) {
        Alert.alert('No Previous Lesson', 'No video found in the previous module.');
        return;
      }
      prevVideoIdx = prevModule.videos.length - 1;
    }

    const video = modules[prevModuleIdx]?.videos?.[prevVideoIdx];
    if (!video || !video.file_url) {
      Alert.alert('No Video', 'This lesson does not have a video file.');
      return;
    }

    navigateToVideo(prevModuleIdx, prevVideoIdx);
  };

  const goToNextVideo = () => {
    if (isNavigating) return;
    if (!courseData) return;

    const modules = courseData.modules;
    let nextModuleIdx = currentModuleIdx;
    let nextVideoIdx = currentVideoIdx + 1;

    const currentModuleVideos = modules[currentModuleIdx]?.videos || [];
    if (nextVideoIdx >= currentModuleVideos.length) {
      nextModuleIdx = currentModuleIdx + 1;
      if (nextModuleIdx >= modules.length) {
        Alert.alert('Course Complete!', 'You have completed all lessons in this course.');
        return;
      }
      const nextModule = modules[nextModuleIdx];
      if (!nextModule || !nextModule.videos || nextModule.videos.length === 0) {
        Alert.alert('No Next Lesson', 'No video found in the next module.');
        return;
      }
      nextVideoIdx = 0;
    }

    const video = modules[nextModuleIdx]?.videos?.[nextVideoIdx];
    if (!video || !video.file_url) {
      Alert.alert('No Video', 'This lesson does not have a video file.');
      return;
    }

    navigateToVideo(nextModuleIdx, nextVideoIdx);
  };

  const menuItems = [
    {
      icon: <MaterialIcons name="playlist-play" size={22} color="#22C58B" />,
      title: "View All Modules",
      subtitle: "Navigate to other modules and lessons",
      onPress: navigateToMyCourses,
    },
    {
      icon: <Icon name="book" size={24} color="#F59E0B" />,
      title: "Take Module Quiz",
      subtitle: "Test your understanding after this lesson",
      onPress: navigateToQuiz,
    },
  ];

  const htmlTagsStyles = {
    body: {
      color: '#4B5563',
      fontSize: 14,
      lineHeight: 22,
    },
    p: {
      marginBottom: 8,
      color: '#4B5563',
      fontSize: 14,
      lineHeight: 22,
    },
    ul: {
      marginTop: 8,
      marginBottom: 8,
      paddingLeft: 0,
    },
    li: {
      marginBottom: 6,
      color: '#4B5563',
      fontSize: 14,
      lineHeight: 20,
      paddingLeft: 10,
    },
    strong: {
      fontWeight: '700',
      color: '#1F2937',
    },
  };

  if (!videoUrl) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="videocam-outline" size={48} color="#666" />
          <Text style={styles.loadingText}>No video selected</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleBack}>
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <Screen style={styles.container} activityState={2}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="chevron-back" size={22} color="#1F3C32" />
          </TouchableOpacity>

          <Text style={styles.headerTitle} numberOfLines={1}>
            {courseData?.title || 'Lesson Details'}
          </Text>

          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconButton} onPress={openModal}>
              <Ionicons name="ellipsis-vertical" size={22} color="#1F3C32" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.navRow}>
            <TouchableOpacity style={styles.navButton} onPress={goToPrevVideo}>
              <Icon name="chevron-left" size={20} color="#666" />
              <Text style={styles.navText}>Prev</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navButton} onPress={toggleFullscreen}>
              <Ionicons name="expand-outline" size={20} color="#666" />
              <Text style={styles.navText}>Full</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.navButton} onPress={goToNextVideo}>
              <Text style={styles.navText}>Next</Text>
              <Icon name="chevron-right" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={1}
            onPress={handleVideoTap}
            style={styles.videoCard}
          >
            <VideoView
              ref={videoRef}
              style={styles.video}
              player={player}
              allowsFullscreen={true}
              contentFit="contain"
              nativeControls={false}
              onLoad={handleLoad}
              onError={handleError}
              onPlaybackStatusUpdate={(status) => {
                if (status === 'ended') {
                  handleEnd();
                }
              }}
            />

            {isLoadingVideo && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#22C58B" />
                <Text style={styles.loadingText}>Loading video...</Text>
              </View>
            )}

            {!isLoadingVideo && !videoError && isControlsVisible && (
              <>
                <View style={styles.videoOverlay}>
                  <View style={styles.videoTopRow}>
                    <View style={styles.videoTag}>
                      <Icon name="video" size={14} color="#fff" />
                      <Text style={styles.videoTagText}>Video Lesson</Text>
                    </View>
                    <View style={styles.videoTime}>
                      <Icon name="clock" size={14} color="#fff" />
                      <Text style={styles.videoTimeText}>{formatTime(duration)}</Text>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.playButton}
                  onPress={handlePlayPause}
                  activeOpacity={0.8}
                >
                  <Icon name={isPlaying ? "pause" : "play"} color="#fff" size={30} />
                </TouchableOpacity>

                <View style={styles.duration}>
                  <Text style={styles.durationText}>{formatTime(currentTime)}</Text>
                </View>

                <TouchableOpacity
                  style={styles.progressIndicator}
                  onPress={handleSeek}
                  activeOpacity={0.8}
                >
                  <View style={[styles.progressBar, { width: `${progress}%` }]} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.speedButton} onPress={handleSpeedChange}>
                  <Text style={styles.speedText}>{playbackSpeed}x</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.muteButton} onPress={toggleMute}>
                  <Ionicons name={isMuted ? "volume-mute" : "volume-high"} size={20} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.skipForwardButton} onPress={handleSkipForward}>
                  <Ionicons name="play-forward" size={20} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.skipBackwardButton} onPress={handleSkipBackward}>
                  <Ionicons name="play-back" size={20} color="#FFF" />
                </TouchableOpacity>
              </>
            )}

            {videoError && (
              <View style={styles.errorOverlay}>
                <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                <Text style={styles.errorText}>Failed to load video</Text>
                <TouchableOpacity style={styles.retryVideoButton} onPress={handleRetry}>
                  <Text style={styles.retryVideoButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.contentCard}>
            <Text style={styles.title}>{videoTitle}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Ionicons name="folder-outline" size={16} color="#888" />
                <Text style={styles.statText}>
                  {moduleTitle && moduleTitle.length > 25
                    ? moduleTitle.substring(0, 25) + '...'
                    : moduleTitle || 'Module'}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Icon name="clock" size={16} color="#888" />
                <Text style={styles.statText}>{duration > 0 ? formatTime(duration) : '--:--'} min</Text>
              </View>
            </View>
            <View style={styles.tagRow}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>{courseData?.title?.substring(0, 30) || 'Course'}</Text>
              </View>
              <View style={styles.tag}>
                <Text style={styles.tagText}>Video Class</Text>
              </View>
            </View>
          </View>

          {videoDescription && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <MaterialIcons name="description" size={18} color="#22C58B" />
                <Text style={styles.heading}>About this lesson</Text>
              </View>
              <RenderHTML
                contentWidth={SCREEN_WIDTH - 68}
                source={{ html: videoDescription }}
                tagsStyles={htmlTagsStyles}
              />
            </View>
          )}

          {moduleDescription && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <MaterialIcons name="info-outline" size={18} color="#2563EB" />
                <Text style={styles.heading}>Module Overview</Text>
              </View>
              <RenderHTML
                contentWidth={SCREEN_WIDTH - 68}
                source={{ html: moduleDescription }}
                tagsStyles={htmlTagsStyles}
              />
            </View>
          )}

          {assessmentId && (
            <View style={styles.quizCard}>
              <View style={styles.quizLeft}>
                <View style={styles.quizIconContainer}>
                  <Icon name="book" size={22} color="#ffff" />
                </View>
                <View>
                  <Text style={styles.quizTitle}>Module Quiz</Text>
                  <Text style={styles.quizSubtitle}>Test your understanding</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.quizViewButton} onPress={navigateToQuiz}>
                <Text style={styles.quizViewText}>Take Quiz</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.moduleProgressCard}>
            <Text style={styles.moduleProgressTitle}>Lesson Progress</Text>
            <View style={styles.moduleProgressBar}>
              <View style={[styles.moduleProgressFill, { width: `${Math.min(progress, 100)}%` }]} />
            </View>
            <Text style={styles.moduleProgressText}>{Math.min(Math.round(progress), 100)}% completed</Text>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>

        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={closeModal}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.dragHandle} />

              <View style={styles.modalHeader}>
                <Text style={styles.modalHeaderTitle}>Lesson Options</Text>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={closeModal}
                >
                  <Ionicons name="close" size={20} color="#999" />
                </TouchableOpacity>
              </View>

              <View style={styles.modalLessonCard}>
                <View style={styles.modalLessonImagePlaceholder}>
                  <Ionicons name="play-circle" size={32} color="#22C58B" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalModuleText}>
                    {moduleTitle?.toUpperCase() || 'MODULE'} • LESSON {currentVideoIdx + 1}
                  </Text>
                  <Text style={styles.modalLessonTitle} numberOfLines={2}>
                    {videoTitle}
                  </Text>
                  <View style={styles.modalTimeRow}>
                    <Ionicons name="time-outline" size={13} color="#8B8B8B" />
                    <Text style={styles.modalTimeText}>{duration > 0 ? formatTime(duration) : '--:--'} min watch</Text>
                  </View>
                </View>
              </View>

              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.modalOption}
                  onPress={() => {
                    if (item.onPress) {
                      item.onPress();
                    }
                  }}
                >
                  <View style={styles.modalLeft}>
                    <View style={styles.modalIconBox}>{item.icon}</View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalOptionTitle}>{item.title}</Text>
                      <Text style={styles.modalOptionSubtitle}>{item.subtitle}</Text>
                    </View>
                  </View>
                  <AntDesign name="right" size={14} color="#B4B4B4" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F5F7",
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7F8',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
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
  watermarkContainer: {
    position: 'absolute',
    top: 50,
    right: 10,
    zIndex: 999,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  watermarkText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    fontWeight: '500',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: STATUSBAR_HEIGHT + 8,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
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
    fontSize: 18,
    fontWeight: "700",
    color: "#20352C",
    flex: 1,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  headerRight: {
    flexDirection: "row",
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F3F5F2",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  scrollContent: {
    paddingTop: STATUSBAR_HEIGHT + 70,
    paddingBottom: 30,
  },
  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  navText: {
    color: "#666",
    fontSize: 14,
    fontWeight: "500",
  },
  videoCard: {
    width: "100%",
    aspectRatio: 16/9,
    backgroundColor: "#000",
    overflow: "hidden",
    position: 'relative',
  },
  video: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: 2,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    zIndex: 2,
  },
  errorText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  videoOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    padding: 12,
    zIndex: 3,
  },
  videoTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  videoTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  videoTagText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 6,
  },
  videoTime: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  videoTimeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 6,
  },
  playButton: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -25,
    marginTop: -25,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    zIndex: 3,
  },
  speedButton: {
    position: "absolute",
    bottom: 45,
    left: 12,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 3,
  },
  speedText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  muteButton: {
    position: "absolute",
    bottom: 45,
    left: 55,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 3,
  },
  skipForwardButton: {
    position: "absolute",
    bottom: 45,
    right: 60,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 3,
  },
  skipBackwardButton: {
    position: "absolute",
    bottom: 45,
    right: 90,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 3,
  },
  duration: {
    position: "absolute",
    bottom: 45,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 3,
  },
  durationText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  progressIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: "rgba(255,255,255,0.3)",
    zIndex: 3,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#22C58B",
  },
  contentCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 20,
    padding: 18,
    borderRadius: 24,
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  sectionCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 12,
    padding: 18,
    borderRadius: 24,
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
    lineHeight: 28,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 12,
  },
  tag: {
    backgroundColor: "#EAFBF4",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 8,
  },
  tagText: {
    color: "#21B57D",
    fontWeight: "600",
    fontSize: 12,
  },
  statsRow: {
    flexDirection: "row",
    marginTop: 12,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
  },
  statText: {
    color: "#666",
    fontSize: 13,
    marginLeft: 4,
    fontWeight: "500",
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  heading: {
    fontSize: 17,
    fontWeight: "700",
    color: "#333",
  },
  quizCard: {
    backgroundColor: "#1fac75",
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  quizLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  quizIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  quizTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
  quizSubtitle: {
    fontSize: 12,
    color: "#fff",
    marginTop: 2,
  },
  quizViewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  quizViewText: {
    color: "#ffff",
    fontWeight: "700",
    fontSize: 14,
  },
  moduleProgressCard: {
    backgroundColor: "#F8FAFA",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E8ECEA",
  },
  moduleProgressTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 10,
  },
  moduleProgressBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ECEEEB",
    overflow: "hidden",
  },
  moduleProgressFill: {
    height: "100%",
    backgroundColor: "#22C58B",
    borderRadius: 3,
  },
  moduleProgressText: {
    color: "#888",
    fontSize: 12,
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  dragHandle: {
    width: 55,
    height: 5,
    borderRadius: 10,
    backgroundColor: "#DDD",
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 18,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  modalHeaderTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#22352F",
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F6F6F6",
    justifyContent: "center",
    alignItems: "center",
  },
  modalLessonCard: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
  },
  modalLessonImagePlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 14,
    backgroundColor: "#EAFBF4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  modalModuleText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#A0A0A0",
    letterSpacing: 0.5,
    marginBottom: 5,
  },
  modalLessonTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#22352F",
    marginBottom: 8,
  },
  modalTimeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  modalTimeText: {
    marginLeft: 4,
    fontSize: 13,
    color: "#8B8B8B",
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F2",
  },
  modalLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  modalIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#F5F8F8",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  modalOptionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#22352F",
  },
  modalOptionSubtitle: {
    marginTop: 2,
    fontSize: 13,
    color: "#9A9A9A",
  },
  retryVideoButton: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#0ca678',
    borderRadius: 8,
  },
  retryVideoButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
});