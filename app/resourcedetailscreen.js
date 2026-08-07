import { Feather, Ionicons } from "@expo/vector-icons";
import { ResizeMode, Video } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import RenderHTML from 'react-native-render-html';
import { WebView } from 'react-native-webview';
import { updateVideoProgress } from "../apis/api";

const { width, height } = Dimensions.get('window');
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;


const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0; // iPhone: no extra padding
  } else {
    return STATUSBAR_HEIGHT + 8; // Android: with padding
  }
};

// ✅ Platform-specific scroll paddingTop (Sirf iPhone ke liye 60)
const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 60; // iPhone: 60px gap
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const getFileType = (url) => {
  if (!url) return null;
  const extension = url.split('.').pop()?.toLowerCase();
  if (['pdf'].includes(extension)) return 'pdf';
  if (['doc', 'docx'].includes(extension)) return 'word';
  if (['mp4', 'webm', 'ogg', 'm3u8'].includes(extension)) return 'video';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) return 'image';
  return 'unknown';
};

export default function ResourceDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const videoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingVideo, setIsLoadingVideo] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isDocumentViewerOpen, setIsDocumentViewerOpen] = useState(false);
  const [documentLoading, setDocumentLoading] = useState(false);
  const [documentError, setDocumentError] = useState(null);

  const resourceId = params.resourceId;
  const resourceTitle = params.resourceTitle || 'Resource';
  const resourceType = params.resourceType || 'Video';
  const resourceUrl = params.resourceUrl || '';
  console.log("Resource URL:", resourceUrl);

  const description = params.description || '';
  const thumbnail = params.thumbnail || '';
  const duration_formatted = params.duration || '';
  const views = parseInt(params.views) || 0;
  const rating = params.rating || '';
  const author = params.author || '';
  const courseTitle = params.courseTitle || '';
  const moduleTitle = params.moduleTitle || '';
  const progressPercentage = parseInt(params.progressPercentage) || 0;
  const resumePosition = parseFloat(params.resumePosition) || 0;
  const fileSize = params.fileSize || '';
  const objectives = params.objectives ? JSON.parse(params.objectives || '[]') : [];
  const tags = params.tags ? JSON.parse(params.tags || '[]') : [];
  const transcript = params.transcript || '';
  const created_at = params.created_at || '';

  const fileType = getFileType(resourceUrl);
  const isVideo = resourceType === 'Video' || resourceType === 'video' || fileType === 'video';
  const isDocument = ['pdf', 'word'].includes(fileType);
  const isPdf = fileType === 'pdf';
  const isWord = fileType === 'word';
  const actualVideoId = isVideo ? resourceId : null;

  useEffect(() => {
    if (progressPercentage > 0) {
      setProgress(progressPercentage);
    }
  }, [progressPercentage]);

  useEffect(() => {
    if (videoRef.current && resumePosition > 0 && !videoError && progressPercentage < 100) {
      setTimeout(() => {
        videoRef.current.setPositionAsync(resumePosition * 1000);
      }, 500);
    }
  }, [videoRef.current, resumePosition, videoError, progressPercentage]);

  useEffect(() => {
    if (!isVideo || videoError || !resourceUrl) return;

    const timer = setTimeout(() => {
      if (videoRef.current && !isPlaying) {
        videoRef.current.playAsync();
        setIsPlaying(true);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [videoRef.current, isVideo, videoError, resourceUrl]);

  const handleBack = () => {
    if (isVideo && progress > 0) {
      saveProgress(progress, currentTime);
    }
    router.back();
  };

  const saveProgress = async (progressPercentage, watchTime) => {
    if (isUpdatingProgress || !actualVideoId || !isVideo) return;

    try {
      setIsUpdatingProgress(true);
      const progressData = {
        progress_percentage: Math.round(progressPercentage),
        watch_time_seconds: Math.round(watchTime),
        is_completed: progressPercentage >= 95
      };

      await updateVideoProgress(actualVideoId, progressData);
    } catch (error) {
      console.error('Failed to save progress:', error);
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  const handlePlayPause = async () => {
    if (videoRef.current && !videoError) {
      try {
        if (isPlaying) {
          await videoRef.current.pauseAsync();
        } else {
          await videoRef.current.playAsync();
        }
        setIsPlaying(!isPlaying);
      } catch (error) {
        console.error('Play/Pause error:', error);
        Alert.alert('Error', 'Failed to play video');
      }
    }
  };

  const handleProgressUpdate = (status) => {
    if (status.isLoaded) {
      const progressPercent = (status.positionMillis / status.durationMillis) * 100;
      setProgress(progressPercent);
      setCurrentTime(status.positionMillis / 1000);
      setDuration(status.durationMillis / 1000);

      if (Math.floor(status.positionMillis / 5000) > Math.floor((status.positionMillis - 1000) / 5000)) {
        saveProgress(progressPercent, status.positionMillis / 1000);
      }
    }
  };

  const handleLoad = (status) => {
    if (status.isLoaded) {
      setIsLoadingVideo(false);
      setVideoError(false);
      if (resumePosition > 0 && progressPercentage < 100) {
        videoRef.current.setPositionAsync(resumePosition * 1000);
      }
    } else if (status.error) {
      console.error('Video load error:', status.error);
      setVideoError(true);
      setIsLoadingVideo(false);
      Alert.alert('Error', 'Failed to load video. Please try again.');
    }
  };

  const handleSeek = (event) => {
    const { locationX } = event.nativeEvent;
    const progressWidth = width - 32 - 80;
    const percent = Math.max(0, Math.min(1, locationX / progressWidth));
    if (videoRef.current && duration > 0 && !videoError) {
      videoRef.current.setPositionAsync(percent * duration * 1000);
      setProgress(percent * 100);
      setCurrentTime(percent * duration);
    }
  };

  const toggleMute = async () => {
    if (videoRef.current && !videoError) {
      try {
        await videoRef.current.setIsMutedAsync(!isMuted);
        setIsMuted(!isMuted);
      } catch (error) {
        console.error('Mute error:', error);
      }
    }
  };

  const handleSpeedChange = () => {
    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    const newSpeed = speeds[nextIndex];
    setPlaybackSpeed(newSpeed);
    if (videoRef.current && !videoError) {
      videoRef.current.setRateAsync(newSpeed, true);
    }
  };

  const handleMarkComplete = () => {
    if (isVideo && actualVideoId) {
      saveProgress(100, duration || 0);
      setProgress(100);
      Alert.alert('Success', 'Resource marked as complete!');
    } else {
      Alert.alert('Success', 'Resource marked as complete!');
    }
  };

  // ============================================
  // PDF VIEW ONLY - NO DOWNLOAD
  // ============================================
  
  const handleOpenDocument = () => {
    if (!resourceUrl) {
      Alert.alert('Error', 'No document URL available');
      return;
    }

    setIsDocumentViewerOpen(true);
    setDocumentLoading(true);
    setDocumentError(null);

    setTimeout(() => {
      setDocumentLoading(false);
    }, 2000);
  };

  const closeDocumentViewer = () => {
    setIsDocumentViewerOpen(false);
    setDocumentLoading(false);
    setDocumentError(null);
  };

  // ============================================
  // SECURE PDF VIEWER - VIEW ONLY, NO DOWNLOAD
  // ============================================
  const renderPdfViewer = () => {
    if (!resourceUrl) return null;

    // Try multiple viewer URLs
    const viewerUrls = [
      `https://docs.google.com/viewer?embedded=true&url=${encodeURIComponent(resourceUrl)}`,
      `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(resourceUrl)}`,
      resourceUrl // Direct PDF (if supported)
    ];

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
              -webkit-touch-callout: none !important;
              -webkit-user-select: none !important;
              user-select: none !important;
              -webkit-tap-highlight-color: transparent;
            }
            body {
              background: #f5f5f5;
              height: 100vh;
              overflow: hidden;
              display: flex;
              justify-content: center;
              align-items: center;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            #container {
              width: 100%;
              height: 100%;
              display: flex;
              flex-direction: column;
              background: #f5f5f5;
            }
            .pdf-wrapper {
              flex: 1;
              width: 100%;
              background: #fff;
              position: relative;
              overflow: hidden;
            }
            .pdf-wrapper iframe {
              width: 100%;
              height: 100%;
              border: none;
              background: #fff;
            }
            .watermark {
              position: fixed;
              bottom: 20px;
              right: 20px;
              color: rgba(0,0,0,0.08);
              font-size: 11px;
              pointer-events: none;
              z-index: 999;
              background: rgba(255,255,255,0.8);
              padding: 4px 14px;
              border-radius: 4px;
              font-weight: 500;
            }
            .security-banner {
              position: fixed;
              bottom: 0;
              left: 0;
              right: 0;
              background: rgba(0,0,0,0.7);
              color: rgba(255,255,255,0.6);
              text-align: center;
              padding: 6px;
              font-size: 10px;
              z-index: 1000;
              backdrop-filter: blur(5px);
              -webkit-backdrop-filter: blur(5px);
              letter-spacing: 0.3px;
            }
            .loader {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              text-align: center;
            }
            .loader-spinner {
              width: 40px;
              height: 40px;
              border: 4px solid #e5e7eb;
              border-top: 4px solid #2563eb;
              border-radius: 50%;
              animation: spin 1s linear infinite;
              margin: 0 auto;
            }
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            .loader-text {
              color: #6b7280;
              font-size: 13px;
              margin-top: 12px;
            }
            ::-webkit-scrollbar {
              width: 0px;
              background: transparent;
            }
            .error-container {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100vh;
              padding: 20px;
              text-align: center;
            }
            .error-icon {
              font-size: 48px;
              margin-bottom: 16px;
            }
            .error-title {
              font-size: 18px;
              font-weight: 600;
              color: #dc2626;
              margin-bottom: 8px;
            }
            .error-sub {
              font-size: 14px;
              color: #6b7280;
              margin-bottom: 16px;
            }
            .retry-btn {
              background: #2563eb;
              color: white;
              border: none;
              padding: 12px 32px;
              border-radius: 8px;
              font-size: 14px;
              font-weight: 500;
              cursor: pointer;
            }
          </style>
          <script>
            document.addEventListener('contextmenu', function(e) {
              e.preventDefault();
              e.stopPropagation();
              return false;
            });
            
            document.addEventListener('keydown', function(e) {
              if (e.ctrlKey || e.metaKey) {
                const blocked = ['s', 'p', 'c', 'v', 'u', 'a', 'x', 'printscreen', 'f12', 'shift'];
                if (blocked.includes(e.key.toLowerCase()) || e.key === 'PrintScreen' || e.key === 'F12') {
                  e.preventDefault();
                  e.stopPropagation();
                  return false;
                }
              }
              if (e.key === 'F12') {
                e.preventDefault();
                return false;
              }
            });
            
            document.addEventListener('dragstart', function(e) {
              e.preventDefault();
              return false;
            });
            
            document.addEventListener('copy', function(e) {
              e.preventDefault();
              return false;
            });
            
            document.addEventListener('cut', function(e) {
              e.preventDefault();
              return false;
            });
            
            document.addEventListener('paste', function(e) {
              e.preventDefault();
              return false;
            });
            
            document.addEventListener('selectstart', function(e) {
              e.preventDefault();
              return false;
            });
            
            let touchTimer;
            document.addEventListener('touchstart', function(e) {
              touchTimer = setTimeout(function() {
                e.preventDefault();
                return false;
              }, 500);
            });
            document.addEventListener('touchmove', function(e) {
              clearTimeout(touchTimer);
            });
            document.addEventListener('touchend', function(e) {
              clearTimeout(touchTimer);
            });
          </script>
        </head>
        <body>
          <div id="container">
            <div class="pdf-wrapper">
              <iframe 
                id="pdf-frame"
                src="${viewerUrls[0]}"
                allow=""
                sandbox="allow-same-origin allow-scripts allow-modals"
                referrerpolicy="no-referrer"
                loading="lazy"
              ></iframe>
              <div class="loader" id="loader">
                <div class="loader-spinner"></div>
                <div class="loader-text">Loading PDF...</div>
              </div>
            </div>
            <div class="watermark">🔒 View Only</div>
            <div class="security-banner">🔒 Protected • View Only • No Download</div>
          </div>
          <script>
            const iframe = document.getElementById('pdf-frame');
            const loader = document.getElementById('loader');
            
            let loadAttempts = 0;
            
            function tryAlternativeViewer() {
              loadAttempts++;
              if (loadAttempts < viewerUrls.length) {
                iframe.src = viewerUrls[loadAttempts];
              } else {
                loader.innerHTML = \`
                  <div class="error-container">
                    <div class="error-icon">📄</div>
                    <div class="error-title">Could not load PDF</div>
                    <div class="error-sub">Please try again or contact support</div>
                    <button class="retry-btn" onclick="location.reload()">Try Again</button>
                  </div>
                \`;
              }
            }
            
            iframe.addEventListener('load', function() {
              loader.style.display = 'none';
            });
            
            iframe.addEventListener('error', function() {
              tryAlternativeViewer();
            });
            
            // Check if PDF loaded properly
            setTimeout(function() {
              try {
                if (iframe.contentDocument && iframe.contentDocument.body) {
                  const bodyText = iframe.contentDocument.body.innerText || '';
                  if (bodyText.includes('No Preview Available') || bodyText.includes('Could not load')) {
                    tryAlternativeViewer();
                  }
                }
              } catch(e) {
                // Cross-origin error - ignore
              }
            }, 5000);
          </script>
        </body>
      </html>
    `;

    return (
      <View style={styles.webviewContainer}>
        <WebView
          source={{ html: htmlContent }}
          style={styles.webview}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.modalLoading}>
              <ActivityIndicator size="large" color="#2563EB" />
              <Text style={styles.modalLoadingText}>Loading PDF...</Text>
            </View>
          )}
          onError={(error) => {
            console.error('WebView error:', error);
            setDocumentError('Failed to load PDF. Please try again.');
            setDocumentLoading(false);
          }}
          onLoadEnd={() => {
            setDocumentLoading(false);
          }}
          scalesPageToFit={true}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          scrollEnabled={true}
          bounces={false}
          overScrollMode="never"
          allowFileAccess={false}
          allowFileAccessFromFileURLs={false}
          allowUniversalAccessFromFileURLs={false}
          incognito={true}
          cacheEnabled={false}
          thirdPartyCookiesEnabled={false}
          sharedCookiesEnabled={false}
          onShouldStartLoadWithRequest={(request) => {
            // Only allow navigation to Google Docs or same domain
            if (request.url.startsWith('http') && 
                !request.url.includes('docs.google.com') && 
                !request.url.includes('google.com') &&
                !request.url.includes(resourceUrl?.split('/')[2] || '')) {
              return false;
            }
            return true;
          }}
        />
        <View style={styles.securityOverlay} pointerEvents="none" />
      </View>
    );
  };

  const getTypeIcon = () => {
    if (isDocument) {
      if (isPdf) return <Feather name="file-text" size={20} color="#DC2626" />;
      if (isWord) return <Feather name="file-text" size={20} color="#2563EB" />;
      return <Feather name="file" size={20} color="#6B7280" />;
    }
    return <Feather name="video" size={20} color="#16A34A" />;
  };

  const getTypeColor = () => {
    if (isDocument) {
      if (isPdf) return { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' };
      if (isWord) return { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' };
      return { bg: '#F3F4F6', text: '#6B7280', border: '#E5E7EB' };
    }
    return { bg: '#F0FDF4', text: '#16A34A', border: '#BBF7D0' };
  };

  const typeColors = getTypeColor();

  const renderDocumentContent = () => {
    if (documentLoading) {
      return (
        <View style={styles.modalLoading}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.modalLoadingText}>Loading PDF...</Text>
        </View>
      );
    }

    if (documentError) {
      return (
        <View style={styles.modalError}>
          <Feather name="alert-circle" size={48} color="#EF4444" />
          <Text style={styles.modalErrorText}>{documentError}</Text>
          <TouchableOpacity
            style={styles.modalRetryButton}
            onPress={handleOpenDocument}
          >
            <Text style={styles.modalRetryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (isPdf) {
      return renderPdfViewer();
    }

    if (isWord) {
      return (
        <View style={styles.webviewContainer}>
          <WebView
            source={{ uri: `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(resourceUrl)}` }}
            style={styles.webview}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.modalLoadingText}>Loading document...</Text>
              </View>
            )}
            onError={() => {
              setDocumentError('Failed to load document');
              setDocumentLoading(false);
            }}
            onLoadEnd={() => {
              setDocumentLoading(false);
            }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            scalesPageToFit={true}
          />
        </View>
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="chevron-back" size={24} color="#1F3C32" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {resourceTitle}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.playerContainer}>
          {isVideo ? (
            <View style={styles.videoWrapper}>
              {resourceUrl && !videoError ? (
                <Video
                  ref={videoRef}
                  source={{ uri: resourceUrl }}
                  style={styles.video}
                  resizeMode={ResizeMode.CONTAIN}
                  onPlaybackStatusUpdate={handleProgressUpdate}
                  onLoad={handleLoad}
                  onError={(error) => {
                    console.error('Video error:', error);
                    setVideoError(true);
                    setIsLoadingVideo(false);
                    Alert.alert('Error', 'Failed to load video. Please check your connection.');
                  }}
                  isMuted={isMuted}
                  rate={playbackSpeed}
                  shouldPlay={false}
                  useNativeControls={false}
                  isLooping={false}
                />
              ) : (
                <View style={styles.placeholderContainer}>
                  <Feather name="video" size={48} color="#9CA3AF" />
                  <Text style={styles.placeholderText}>No video available</Text>
                </View>
              )}

              {isLoadingVideo && resourceUrl && !videoError && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color="#16A34A" />
                  <Text style={styles.loadingText}>Loading video...</Text>
                </View>
              )}

              {resourceUrl && !videoError && (
                <>
                  <TouchableOpacity style={styles.playButton} onPress={handlePlayPause}>
                    <Ionicons name={isPlaying ? "pause" : "play"} size={32} color="#FFF" />
                  </TouchableOpacity>

                  <View style={styles.controls}>
                    <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
                    <TouchableOpacity style={styles.progressBar} onPress={handleSeek} activeOpacity={0.8}>
                      <View style={[styles.progressFill, { width: `${progress}%` }]} />
                    </TouchableOpacity>
                    <Text style={styles.timeText}>{formatTime(duration)}</Text>
                  </View>

                  <View style={styles.bottomControls}>
                    <TouchableOpacity onPress={toggleMute} style={styles.controlButton}>
                      <Ionicons name={isMuted ? "volume-mute" : "volume-high"} size={22} color="#FFF" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSpeedChange} style={styles.controlButton}>
                      <Text style={styles.speedText}>{playbackSpeed}x</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.controlButton}
                      onPress={() => {
                        if (videoRef.current && !videoError) {
                          videoRef.current.setPositionAsync(Math.max(currentTime - 10, 0) * 1000);
                        }
                      }}
                    >
                      <Ionicons name="play-back" size={22} color="#FFF" />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.controlButton, styles.playControlButton]} onPress={handlePlayPause}>
                      <Ionicons name={isPlaying ? "pause" : "play"} size={28} color="#FFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.controlButton}
                      onPress={() => {
                        if (videoRef.current && !videoError) {
                          videoRef.current.setPositionAsync(Math.min(currentTime + 10, duration) * 1000);
                        }
                      }}
                    >
                      <Ionicons name="play-forward" size={22} color="#FFF" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.watermark}>
                    <Text style={styles.watermarkText}>Protected Content</Text>
                  </View>

                  {progress > 0 && progress < 100 && (
                    <View style={styles.progressIndicator}>
                      <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
                    </View>
                  )}
                  {progress === 100 && (
                    <View style={[styles.progressIndicator, { backgroundColor: '#16A34A' }]}>
                      <View style={[styles.progressBarFill, { width: '100%' }]} />
                    </View>
                  )}
                </>
              )}
            </View>
          ) : isDocument ? (
            <TouchableOpacity
              style={styles.documentContainer}
              onPress={handleOpenDocument}
              activeOpacity={0.8}
            >
              <View style={styles.documentIconContainer}>
                {isPdf ? (
                  <Feather name="file-text" size={64} color="#DC2626" />
                ) : isWord ? (
                  <Feather name="file-text" size={64} color="#2563EB" />
                ) : (
                  <Feather name="file" size={64} color="#6B7280" />
                )}
              </View>
              <Text style={styles.documentTitle}>
                {isPdf ? 'PDF Document' : isWord ? 'Word Document' : 'Document'}
              </Text>
              <Text style={styles.documentName} numberOfLines={1}>
                {resourceUrl?.split('/').pop() || 'Document'}
              </Text>
              {fileSize && (
                <Text style={styles.documentSize}>{fileSize}</Text>
              )}
              <View style={styles.documentBadges}>
                {isPdf && (
                  <View style={[styles.documentBadge, { backgroundColor: '#FEF2F2' }]}>
                    <Text style={[styles.documentBadgeText, { color: '#DC2626' }]}>PDF</Text>
                  </View>
                )}
                {isWord && (
                  <View style={[styles.documentBadge, { backgroundColor: '#EFF6FF' }]}>
                    <Text style={[styles.documentBadgeText, { color: '#2563EB' }]}>Word</Text>
                  </View>
                )}
                {fileSize && (
                  <View style={[styles.documentBadge, { backgroundColor: '#F3F4F6' }]}>
                    <Text style={[styles.documentBadgeText, { color: '#6B7280' }]}>{fileSize}</Text>
                  </View>
                )}
              </View>
              <View style={styles.documentViewOnlyBadge}>
                <Feather name="lock" size={12} color="#92400E" />
                <Text style={styles.documentViewOnlyText}> View Only</Text>
              </View>
              <TouchableOpacity
                style={styles.viewDocumentButton}
                onPress={handleOpenDocument}
              >
                <Feather name="eye" size={18} color="#FFF" />
                <Text style={styles.viewDocumentButtonText}>View Document</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ) : (
            <Image
              source={{ uri: thumbnail || 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800' }}
              style={styles.thumbnail}
            />
          )}
        </View>

        <View style={[styles.typeBadge, { backgroundColor: typeColors.bg, borderColor: typeColors.border }]}>
          {getTypeIcon()}
          <Text style={[styles.typeBadgeText, { color: typeColors.text }]}>
            {isDocument ? (isPdf ? 'PDF Document' : isWord ? 'Word Document' : 'Document') : 'Video'}
          </Text>
          {isVideo && progress === 100 && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#16A34A" />
              <Text style={styles.completedBadgeText}>Completed</Text>
            </View>
          )}
          {isVideo && progress > 0 && progress < 100 && (
            <View style={styles.progressBadge}>
              <Text style={styles.progressBadgeText}>{Math.round(progress)}%</Text>
            </View>
          )}
          {isDocument && (
            <View style={styles.viewOnlyBadge}>
              <Feather name="lock" size={10} color="#92400E" />
              <Text style={styles.viewOnlyBadgeText}> View Only</Text>
            </View>
          )}
        </View>

        <Text style={styles.title}>{resourceTitle}</Text>

        {courseTitle && (
          <Text style={styles.courseInfo}>
            {courseTitle}
            {moduleTitle && <Text style={styles.moduleInfo}> • {moduleTitle}</Text>}
          </Text>
        )}

        <View style={styles.metaRow}>
          {duration_formatted && !isDocument && (
            <View style={styles.metaItem}>
              <Feather name="clock" size={14} color="#9CA3AF" />
              <Text style={styles.metaText}>{duration_formatted}</Text>
            </View>
          )}
          {fileSize && isDocument && (
            <View style={styles.metaItem}>
              <Feather name="file" size={14} color="#9CA3AF" />
              <Text style={styles.metaText}>{fileSize}</Text>
            </View>
          )}
          {views > 0 && (
            <View style={styles.metaItem}>
              <Feather name="eye" size={14} color="#9CA3AF" />
              <Text style={styles.metaText}>{views.toLocaleString()} views</Text>
            </View>
          )}
          {author && (
            <View style={styles.metaItem}>
              <Feather name="user" size={14} color="#9CA3AF" />
              <Text style={styles.metaText}>By {author}</Text>
            </View>
          )}
          {created_at && (
            <View style={styles.metaItem}>
              <Feather name="calendar" size={14} color="#9CA3AF" />
              <Text style={styles.metaText}>{new Date(created_at).toLocaleDateString()}</Text>
            </View>
          )}
        </View>

        {description && (
          <View style={styles.descriptionContainer}>
            <RenderHTML
              contentWidth={width - 32}
              source={{ html: description }}
              tagsStyles={{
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
                strong: {
                  fontWeight: '700',
                  color: '#1F2937',
                },
                ul: {
                  paddingLeft: 16,
                  marginBottom: 8,
                },
                ol: {
                  paddingLeft: 16,
                  marginBottom: 8,
                },
                li: {
                  marginBottom: 4,
                  color: '#4B5563',
                  fontSize: 14,
                  lineHeight: 20,
                },
              }}
            />
          </View>
        )}

        {objectives.length > 0 && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Learning Objectives</Text>
            {objectives.map((obj, index) => (
              <View key={index} style={styles.objectiveItem}>
                <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
                <Text style={styles.objectiveText}>{obj}</Text>
              </View>
            ))}
          </View>
        )}

        {transcript && (
          <View style={styles.sectionContainer}>
            <TouchableOpacity
              style={styles.transcriptHeader}
              onPress={() => setShowTranscript(!showTranscript)}
            >
              <Text style={styles.sectionTitle}>Transcript</Text>
              <Ionicons name={showTranscript ? "chevron-up" : "chevron-down"} size={20} color="#6B7280" />
            </TouchableOpacity>
            {showTranscript && (
              <View style={styles.transcriptContainer}>
                <Text style={styles.transcriptText}>{transcript}</Text>
              </View>
            )}
          </View>
        )}

        {tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {tags.map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {isVideo && (
          <View style={styles.progressCard}>
            <Text style={styles.progressCardTitle}>Your Progress</Text>
            <View style={styles.progressRow}>
              <Text style={styles.progressStatus}>
                {progress === 100 ? 'Completed' : progress > 0 ? 'In Progress' : 'Not Started'}
              </Text>
              <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFillFull, { width: `${Math.round(progress)}%` }]} />
            </View>
            {currentTime > 0 && (
              <Text style={styles.progressTime}>
                Watched: {formatTime(currentTime)}
                {duration > 0 && ` / ${formatTime(duration)}`}
              </Text>
            )}
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handlePlayPause}
            >
              <Ionicons name={progress > 0 ? "play-circle" : "play"} size={20} color="#FFF" />
              <Text style={styles.continueButtonText}>
                {progress > 0 ? 'Continue Learning' : 'Start Learning'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {isDocument && (
          <View style={[styles.documentCard, { backgroundColor: isPdf ? '#FEF2F2' : '#EFF6FF' }]}>
            <Text style={styles.documentCardTitle}>Document Details</Text>
            <View style={styles.documentCardRow}>
              <Feather name={isPdf ? "file-text" : "file"} size={16} color={isPdf ? '#DC2626' : '#2563EB'} />
              <Text style={styles.documentCardName} numberOfLines={1}>
                {resourceUrl?.split('/').pop() || 'Document'}
              </Text>
            </View>
            {fileSize && (
              <Text style={styles.documentCardSize}>Size: {fileSize}</Text>
            )}
            <Text style={styles.documentCardType}>
              Type: {isPdf ? 'PDF Document' : isWord ? 'Word Document' : 'Document'}
            </Text>
            <View style={styles.documentCardSecurityContainer}>
              <Text style={styles.documentCardSecurity}>🔒 View Only</Text>
              <Text style={styles.documentCardSecuritySub}>No download or copy available</Text>
            </View>
            <TouchableOpacity
              style={[styles.viewDocumentButton2, { backgroundColor: isPdf ? '#DC2626' : '#2563EB' }]}
              onPress={handleOpenDocument}
            >
              <Feather name="eye" size={18} color="#FFF" />
              <Text style={styles.viewDocumentButtonText2}>
                {isPdf ? 'View PDF' : isWord ? 'Open Document' : 'View Document'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.protectedNotice}>
          <Text style={styles.protectedNoticeTitle}>🔒 Protected Content</Text>
          <Text style={styles.protectedNoticeText}>Recording or redistribution prohibited</Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal
        visible={isDocumentViewerOpen}
        transparent
        animationType="slide"
        onRequestClose={closeDocumentViewer}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <TouchableOpacity onPress={closeDocumentViewer} style={styles.modalCloseButton}>
                  <Ionicons name="close" size={24} color="#1F2937" />
                </TouchableOpacity>
                <Text style={styles.modalHeaderTitle}>
                  {isPdf ? 'PDF Document' : 'Word Document'}
                </Text>
              </View>
              <View style={styles.modalHeaderRight}>
                <View style={styles.modalViewOnlyBadge}>
                  <Feather name="lock" size={12} color="#92400E" />
                  <Text style={styles.modalViewOnlyBadgeText}> View Only</Text>
                </View>
              </View>
            </View>

            <View style={styles.modalContent}>
              {renderDocumentContent()}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: STATUSBAR_HEIGHT + 8,
    paddingBottom: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3F5F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginHorizontal: 12,
  },
  scrollView: {
    flex: 1,
    paddingTop: STATUSBAR_HEIGHT + 58,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 130,
  },
  playerContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
    minHeight: 200,
  },
  videoWrapper: {
    flex: 1,
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
  },
  placeholderText: {
    color: '#9CA3AF',
    fontSize: 14,
    marginTop: 8,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  loadingText: {
    color: '#FFF',
    fontSize: 14,
    marginTop: 12,
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -30,
    marginTop: -30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controls: {
    position: 'absolute',
    bottom: 60,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeText: {
    color: '#FFF',
    fontSize: 10,
    minWidth: 35,
    fontFamily: 'monospace',
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#555',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#16A34A',
    borderRadius: 2,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  controlButton: {
    padding: 6,
  },
  playControlButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    padding: 8,
  },
  speedText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  watermark: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  watermarkText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    fontWeight: '500',
  },
  progressIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#16A34A',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  documentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 20,
    minHeight: 400,
    width: '100%',
  },
  documentIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 20,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  documentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
  },
  documentName: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  documentSize: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  documentBadges: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  documentBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  documentBadgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  documentViewOnlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  documentViewOnlyText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
  },
  viewDocumentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
  },
  viewDocumentButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 16,
    gap: 6,
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 4,
  },
  completedBadgeText: {
    fontSize: 10,
    color: '#16A34A',
    fontWeight: '500',
  },
  progressBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  progressBadgeText: {
    fontSize: 10,
    color: '#D97706',
    fontWeight: '500',
  },
  viewOnlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 4,
  },
  viewOnlyBadgeText: {
    fontSize: 10,
    color: '#92400E',
    fontWeight: '500',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 12,
  },
  courseInfo: {
    fontSize: 14,
    color: '#16A34A',
    fontWeight: '500',
    marginTop: 4,
  },
  moduleInfo: {
    color: '#9CA3AF',
    fontWeight: '400',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: '#6B7280',
  },
  descriptionContainer: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22,
  },
  sectionContainer: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  objectiveText: {
    flex: 1,
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  transcriptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transcriptContainer: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
    maxHeight: 200,
  },
  transcriptText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 6,
  },
  tag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: '#6B7280',
  },
  progressCard: {
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 16,
    marginTop: 16,
  },
  progressCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressStatus: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFillFull: {
    height: '100%',
    backgroundColor: '#16A34A',
    borderRadius: 3,
  },
  progressTime: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16A34A',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 12,
    gap: 8,
  },
  continueButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  markCompleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: 8,
    gap: 6,
  },
  markCompleteText: {
    fontSize: 14,
    color: '#16A34A',
    fontWeight: '500',
  },
  documentCard: {
    padding: 16,
    borderRadius: 16,
    marginTop: 16,
  },
  documentCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  documentCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  documentCardName: {
    flex: 1,
    fontSize: 14,
    color: '#4B5563',
  },
  documentCardSize: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  documentCardType: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  documentCardSecurityContainer: {
    marginTop: 4,
  },
  documentCardSecurity: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '500',
  },
  documentCardSecuritySub: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  viewDocumentButton2: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 12,
    gap: 8,
  },
  viewDocumentButtonText2: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  markCompleteDocumentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: 8,
    gap: 6,
  },
  markCompleteDocumentText: {
    fontSize: 14,
    color: '#16A34A',
    fontWeight: '500',
  },
  protectedNotice: {
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
    paddingLeft: 12,
    paddingVertical: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 4,
    marginTop: 12,
  },
  protectedNoticeTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#DC2626',
  },
  protectedNoticeText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 2,
  },
 modalOverlay: {
  flex: 1,
  backgroundColor: '#FFF',
  paddingTop:60  // ✅ White background
},
 modalContainer: {
  flex: 1,                 // ✅ Full screen
  backgroundColor: '#FFF',
},
 modalHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 20,
  paddingVertical: 16,
  paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
  borderBottomWidth: 1,
  borderBottomColor: '#F0F0F0',
  backgroundColor: '#FFF',
},
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modalCloseButton: {
    padding: 4,
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  modalHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalViewOnlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  modalViewOnlyBadgeText: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
  },
modalContent: {
  flex: 1,
  backgroundColor: '#F8FAFC',
  padding: 0,
  paddingTop: 10, // ✅ Small gap between header and PDF
},
  modalLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  modalLoadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  modalError: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  modalErrorText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 8,
  },
  modalRetryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#2563EB',
    borderRadius: 8,
  },
  modalRetryButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  modalDocumentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
    padding: 20,
  },
  modalDocumentIcon: {
    marginBottom: 16,
  },
  modalDocumentName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
  },
  modalDocumentType: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  modalSecurityContainer: {
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
    alignItems: 'center',
    width: '100%',
  },
  modalDocumentSecurity: {
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '600',
  },
  modalDocumentSecuritySub: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  modalOpenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
  },
  modalOpenButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  modalCloseDocumentButton: {
    marginTop: 12,
    paddingVertical: 10,
  },
  modalCloseDocumentText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },
  webviewContainer: {
  flex: 1,                 // ✅ Full height
  width: '100%',
  backgroundColor: '#F8FAFC',
},
  webview: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F8FAFC',
  },
  securityOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
});