import { Ionicons } from "@expo/vector-icons";
import { ResizeMode, Video } from 'expo-av';
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { updateVideoProgress } from "../apis/api";

const CoursePlayerScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const videoRef = useRef(null);
    
    const [scrollY, setScrollY] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoadingVideo, setIsLoadingVideo] = useState(true);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);
    const [videoError, setVideoError] = useState(false);

    const videoId = params.videoId;
    const videoTitle = params.videoTitle || 'Video';
    const videoUrl = params.videoUrl || '';
    const moduleTitle = params.moduleTitle || '';
    const courseTitle = params.courseTitle || '';
    const resumePosition = parseFloat(params.resumePosition) || 0;
    const progressPercentage = parseFloat(params.progressPercentage) || 0;

    useEffect(() => {
        if (videoRef.current && resumePosition > 0 && !videoError) {
            setTimeout(() => {
                videoRef.current.setPositionAsync(resumePosition * 1000);
            }, 500);
        }
    }, [videoRef.current, resumePosition, videoError]);

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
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
            
            const response = await updateVideoProgress(videoId, progressData);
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
            if (resumePosition > 0) {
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
        const width = 300; 
        const percent = Math.max(0, Math.min(1, locationX / width));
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

    const formatTime = (time) => {
        if (!time || isNaN(time) || time === Infinity) return '0:00';
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const handleBack = () => {
        if (progress > 0 && videoId) {
            saveProgress(progress, currentTime);
        }
        router.back();
    };

    const handleMarkComplete = () => {
        if (videoId) {
            saveProgress(100, duration || 0);
            setProgress(100);
            Alert.alert('Success', 'Lesson marked as complete!');
        }
    };

    const handleRetry = () => {
        setVideoError(false);
        setIsLoadingVideo(true);
        if (videoRef.current) {
            videoRef.current.reloadAsync();
        }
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
        <SafeAreaView style={styles.container}>
            <View style={[styles.videoContainer, scrollY > 50 && styles.videoContainerShadow]}>
                {videoUrl && !videoError ? (
                    <Video
                        ref={videoRef}
                        source={{ 
                            uri: videoUrl,
                            headers: {
                                'Accept': '*/*',
                            }
                        }}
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
                    <View style={styles.noVideoContainer}>
                        {videoError ? (
                            <>
                                <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                                <Text style={styles.noVideoText}>Failed to load video</Text>
                                <TouchableOpacity style={styles.retryVideoButton} onPress={handleRetry}>
                                    <Text style={styles.retryVideoButtonText}>Retry</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <>
                                <Ionicons name="videocam-outline" size={48} color="#666" />
                                <Text style={styles.noVideoText}>No video available</Text>
                            </>
                        )}
                    </View>
                )}

                {isLoadingVideo && videoUrl && !videoError && (
                    <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color="#0ca678" />
                        <Text style={styles.loadingText}>Loading video...</Text>
                    </View>
                )}

                <View style={styles.topIcons}>
                    <TouchableOpacity style={styles.iconCircle} onPress={handleBack}>
                        <Ionicons name="arrow-back" size={18} color="#FFF" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.iconCircle} onPress={handleSpeedChange}>
                        <Text style={styles.speedText}>{playbackSpeed}x</Text>
                    </TouchableOpacity>
                </View>

                {videoUrl && !videoError && (
                    <>
                        <TouchableOpacity style={styles.playBtn} onPress={handlePlayPause}>
                            <Ionicons name={isPlaying ? "pause" : "play"} size={28} color="#FFF" />
                        </TouchableOpacity>

                        <View style={styles.controls}>
                            <Text style={styles.time}>{formatTime(currentTime)}</Text>

                            <TouchableOpacity 
                                style={styles.progressBar} 
                                onPress={handleSeek}
                                activeOpacity={0.8}
                            >
                                <View style={[styles.progressFill, { width: `${progress}%` }]} />
                            </TouchableOpacity>

                            <Text style={styles.time}>{formatTime(duration)}</Text>
                        </View>

                        <View style={styles.bottomControls}>
                            <TouchableOpacity onPress={toggleMute} style={styles.controlBtn}>
                                <Ionicons 
                                    name={isMuted ? "volume-mute" : "volume-high"} 
                                    size={20} 
                                    color="#FFF" 
                                />
                            </TouchableOpacity>

                            <TouchableOpacity 
                                onPress={() => {
                                    if (videoRef.current && !videoError) {
                                        videoRef.current.setPositionAsync(
                                            Math.max(currentTime - 10, 0) * 1000
                                        );
                                    }
                                }} 
                                style={styles.controlBtn}
                            >
                                <Ionicons name="play-back" size={20} color="#FFF" />
                            </TouchableOpacity>

                            <TouchableOpacity onPress={handlePlayPause} style={styles.controlBtn}>
                                <Ionicons 
                                    name={isPlaying ? "pause" : "play"} 
                                    size={24} 
                                    color="#FFF" 
                                />
                            </TouchableOpacity>

                            <TouchableOpacity 
                                onPress={() => {
                                    if (videoRef.current && !videoError) {
                                        videoRef.current.setPositionAsync(
                                            Math.min(currentTime + 10, duration) * 1000
                                        );
                                    }
                                }} 
                                style={styles.controlBtn}
                            >
                                <Ionicons name="play-forward" size={20} color="#FFF" />
                            </TouchableOpacity>
                        </View>

                        {/* Watermark */}
                        <View style={styles.watermark}>
                            <Text style={styles.watermarkText}>Protected Content</Text>
                        </View>
                    </>
                )}
            </View>

            <ScrollView 
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                contentContainerStyle={styles.scrollContent}
            >
                <Text style={styles.module}>{moduleTitle || 'MODULE 1 • LESSON 1'}</Text>

                <Text style={styles.title}>{videoTitle}</Text>

                <View style={styles.actions}>
                    <TouchableOpacity 
                        style={[styles.actionBtn, progress >= 95 && styles.actionBtnCompleted]} 
                        onPress={handleMarkComplete}
                    >
                        <Ionicons 
                            name={progress >= 95 ? "checkmark-circle" : "checkmark-circle-outline"} 
                            size={18} 
                            color={progress >= 95 ? "#FFF" : "#18B58A"} 
                        />
                        <Text style={[styles.actionText, progress >= 95 && styles.actionTextCompleted]}>
                            {progress >= 95 ? 'Completed' : 'Mark Complete'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionBtn}>
                        <Ionicons name="document-text-outline" size={18} color="#555" />
                        <Text style={styles.actionText}>Notes</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.sectionTitle}>Video Progress</Text>
                <Text style={styles.progressLabel}>
                    {Math.round(progress)}% Completed
                </Text>

                <View style={styles.progressBarFull}>
                    <View style={[styles.progressFillFull, { width: `${Math.min(100, progress)}%` }]} />
                </View>

                <Text style={styles.sectionTitle}>Course</Text>
                <Text style={styles.moduleTitle}>{courseTitle || 'Course Title'}</Text>

                <View style={{ height: 30 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFF",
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
    videoContainer: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 220,
        backgroundColor: "#000",
        zIndex: 10,
    },
    videoContainerShadow: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    video: {
        width: "100%",
        height: "100%",
    },
    noVideoContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1A1A1A',
        padding: 20,
    },
    noVideoText: {
        color: '#999',
        fontSize: 14,
        marginTop: 8,
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    topIcons: {
        position: "absolute",
        top: 60,
        left: 20,
        right: 20,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    iconCircle: {
        backgroundColor: "rgba(0,0,0,0.5)",
        padding: 8,
        borderRadius: 20,
    },
    speedText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '600',
    },
    playBtn: {
        position: "absolute",
        top: "40%",
        alignSelf: "center",
        backgroundColor: "rgba(12,166,120,0.9)",
        padding: 16,
        borderRadius: 30,
    },
    controls: {
        position: "absolute",
        bottom: 50,
        left: 10,
        right: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    time: {
        color: "#FFF",
        fontSize: 10,
        minWidth: 35,
    },
    progressBar: {
        flex: 1,
        height: 4,
        backgroundColor: "#555",
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: "100%",
        backgroundColor: "#0ca678",
    },
    bottomControls: {
        position: 'absolute',
        bottom: 10,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },
    controlBtn: {
        padding: 4,
    },
    watermark: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 8,
    },
    watermarkText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 10,
        fontWeight: '500',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingTop: 240,
        paddingHorizontal: 16,
        paddingBottom: 30,
    },
    module: {
        fontSize: 12,
        color: "#0ca678",
        fontWeight: "600",
        marginBottom: 4,
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
        marginVertical: 6,
        color: "#111",
    },
    actions: {
        flexDirection: "row",
        gap: 10,
        marginVertical: 16,
    },
    actionBtn: {
        flex: 1,
        backgroundColor: "#e6f7f1",
        padding: 18,
        borderRadius: 10,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
        gap: 6,
    },
    actionBtnCompleted: {
        backgroundColor: "#0ca678",
    },
    actionText: {
        fontSize: 14,
        fontWeight: "500",
        color: "#111",
    },
    actionTextCompleted: {
        color: "#FFF",
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        marginTop: 10,
        marginBottom: 8,
        color: "#111",
    },
    progressLabel: {
        fontSize: 12,
        color: "#777",
        marginBottom: 8,
    },
    progressBarFull: {
        height: 6,
        backgroundColor: "#EEE",
        borderRadius: 6,
        overflow: "hidden",
    },
    progressFillFull: {
        height: "100%",
        backgroundColor: "#0ca678",
    },
    moduleTitle: {
        fontSize: 14,
        fontWeight: "600",
        marginVertical: 8,
        color: "#333",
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

export default CoursePlayerScreen;