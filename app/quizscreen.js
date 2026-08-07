import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { startAssessment, submitAnswer, submitAssessmentFinal } from "../apis/api";

const { width,height } = Dimensions.get('window');
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
 return 60;  } else {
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

// Toast Component
const Toast = ({ message, type, onClose }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 50,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => onClose());
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  const bgColor = type === 'error' ? '#EF4444' : 
                  type === 'success' ? '#10B981' : 
                  type === 'warning' ? '#F59E0B' : '#3B82F6';

  const icon = type === 'error' ? '✕' : 
               type === 'success' ? '✓' : 
               type === 'warning' ? '⚠' : 'ℹ';

  return (
    <Animated.View style={[
      styles.toastContainer,
      { backgroundColor: bgColor, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
    ]}>
      <View style={styles.toastIconContainer}>
        <Text style={styles.toastIcon}>{icon}</Text>
      </View>
      <Text style={styles.toastMessage}>{message}</Text>
      <TouchableOpacity onPress={onClose} style={styles.toastClose}>
        <Text style={styles.toastCloseText}>×</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function AssessmentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // State for assessment data
  const [assessment, setAssessment] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  
  // UI States
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedQuestions, setMarkedQuestions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('--:--');
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  
  // Toast state
  const [toast, setToast] = useState(null);
  
  // Refs to prevent multiple API calls
  const hasFetchedRef = useRef(false);
  const timerRef = useRef(null);
  const submittedQuestionsRef = useRef(new Set());
  const isMountedRef = useRef(true);

  // Get assessment ID from params
  const assessmentId = params.assessmentId;

  // Show toast function
  const showToast = (message, type = 'success') => {
    if (isMountedRef.current) {
      setToast({ message, type });
    }
  };

  // Cleanup function
  const cleanup = () => {
    isMountedRef.current = false;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // Handle back navigation with progress save
  const handleBack = async () => {
    if (attemptId && Object.keys(answers).length > 0) {
      try {
        setIsSubmitting(true);
        let savedCount = 0;
        
        for (let i = 0; i < questions.length; i++) {
          const question = questions[i];
          if (!question) continue;
          
          const answerKey = `${i}-${answers[i]}`;
          if (submittedQuestionsRef.current.has(answerKey)) continue;
          
          const answerValue = answers[i] !== undefined 
            ? String.fromCharCode(65 + answers[i]) 
            : null;
          const isMarked = markedQuestions.includes(i);
          
          await submitAnswer(
            attemptId,
            question.id,
            answerValue,
            0,
            isMarked
          );
          
          if (answers[i] !== undefined) {
            submittedQuestionsRef.current.add(answerKey);
            savedCount++;
          }
        }
        
        if (savedCount > 0) {
        }
      } catch (error) {
        console.error('Failed to save progress on back:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
    
    cleanup();
    router.back();
  };

  useEffect(() => {
    if (hasFetchedRef.current) return;
    
    const fetchAssessment = async () => {
      if (!assessmentId) {
        setError('No assessment ID provided');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null); 
        const response = await startAssessment(assessmentId);
        if (response && response.success) {
          const data = response.data;
          
          setAssessment(data.assessment);
          setAttempt(data.attempt);
          setQuestions(data.questions || []);
          setUserAnswers(data.user_answers || {});
          setAttemptId(data.attempt?.id);

          const timeLimitSeconds = (data.assessment?.time_limit_minutes || 0) * 60;
          setTotalSeconds(timeLimitSeconds);
          
          const minutes = Math.floor(timeLimitSeconds / 60);
          const seconds = timeLimitSeconds % 60;
          setTimeRemaining(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);

          const initialAnswers = {};
          const initialMarked = [];
          
          if (data.user_answers && Object.keys(data.user_answers).length > 0) {
            Object.keys(data.user_answers).forEach(key => {
              const questionIndex = data.questions.findIndex(q => q.id === parseInt(key));
              if (questionIndex !== -1) {
                initialAnswers[questionIndex] = data.user_answers[key];
                submittedQuestionsRef.current.add(questionIndex);
              }
            });
          }
          
          if (data.attempt?.marked_for_review && Array.isArray(data.attempt.marked_for_review)) {
            data.attempt.marked_for_review.forEach(qId => {
              const questionIndex = data.questions.findIndex(q => q.id === qId);
              if (questionIndex !== -1) {
                initialMarked.push(questionIndex);
              }
            });
          }
          
          setAnswers(initialAnswers);
          setMarkedQuestions(initialMarked);
          setQuestionStartTime(Date.now());

          hasFetchedRef.current = true;

        } else {
          setError(response?.message || 'Failed to load assessment');
        }
      } catch (err) {
        console.error('Error fetching assessment:', err);
        setError(err.message || 'Failed to load assessment');
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    };

    fetchAssessment();

    return () => {
      cleanup();
    };
  }, [assessmentId]);

  // Timer effect
  useEffect(() => {
    if (isLoading || !assessment) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setTotalSeconds(prev => {
        if (prev <= 0) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          handleSubmit();
          return 0;
        }
        const minutes = Math.floor(prev / 60);
        const seconds = prev % 60;
        setTimeRemaining(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isLoading, assessment]);

  const handleAnswerSelect = async (questionIndex, optionIndex) => {
    if (isSubmitting || submittingAnswer) return;
    
    const question = questions[questionIndex];
    if (!question) return;

    const answerKey = `${questionIndex}-${optionIndex}`;
    if (submittedQuestionsRef.current.has(answerKey)) {
      return;
    }

    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);
    
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: optionIndex
    }));

    const answerValue = String.fromCharCode(65 + optionIndex);
    const isMarked = markedQuestions.includes(questionIndex);

    try {
      setSubmittingAnswer(true);
      const response = await submitAnswer(
        attemptId,
        question.id,
        answerValue,
        timeSpent,
        isMarked
      );      
      submittedQuestionsRef.current.add(answerKey);
      setQuestionStartTime(Date.now());
      
    } catch (error) {
      console.error('Failed to submit answer:', error);
      showToast('Failed to save your answer. Please try again.', 'error');
    } finally {
      if (isMountedRef.current) {
        setSubmittingAnswer(false);
      }
    }
  };

  const navigateToQuestion = (index) => {
    if (index < 0 || index >= (questions?.length || 0)) return;
    setCurrentQuestion(index);
    setQuestionStartTime(Date.now());
  };

  const handleMarkReview = async () => {
    const question = questions[currentQuestion];
    if (!question || !attemptId) return;

    const isCurrentlyMarked = markedQuestions.includes(currentQuestion);
    let newMarkedQuestions;
    
    if (isCurrentlyMarked) {
      newMarkedQuestions = markedQuestions.filter(q => q !== currentQuestion);
    } else {
      newMarkedQuestions = [...markedQuestions, currentQuestion];
    }
    
    setMarkedQuestions(newMarkedQuestions);
    
    try {
      const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);
      const answerValue = answers[currentQuestion] !== undefined 
        ? String.fromCharCode(65 + answers[currentQuestion]) 
        : null;
      
      await submitAnswer(
        attemptId,
        question.id,
        answerValue,
        timeSpent,
        !isCurrentlyMarked
      );
      
      showToast(isCurrentlyMarked ? 'Question unmarked for review' : 'Question marked for review', 'success');
    } catch (error) {
      console.error('Failed to update mark for review:', error);
      showToast('Failed to update review status', 'error');
    }
  };

  const handleSaveProgress = async () => {
    if (!attemptId) return;
    
    try {
      setSubmittingAnswer(true);
      let savedCount = 0;
      
      for (let i = 0; i < questions.length; i++) {
        const question = questions[i];
        if (!question) continue;
        
        const answerKey = `${i}-${answers[i]}`;
        if (submittedQuestionsRef.current.has(answerKey)) continue;
        
        const answerValue = answers[i] !== undefined 
          ? String.fromCharCode(65 + answers[i]) 
          : null;
        const isMarked = markedQuestions.includes(i);
        const timeSpent = 0;
        
        await submitAnswer(
          attemptId,
          question.id,
          answerValue,
          timeSpent,
          isMarked
        );
        
        if (answers[i] !== undefined) {
          submittedQuestionsRef.current.add(answerKey);
          savedCount++;
        }
      }
      
      showToast(`Progress saved successfully! ${savedCount} answers updated.`, 'success');
    } catch (error) {
      console.error('Failed to save progress:', error);
      showToast('Failed to save progress. Please try again.', 'error');
    } finally {
      if (isMountedRef.current) {
        setSubmittingAnswer(false);
      }
    }
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, index) => {
      if (answers[index] !== undefined && answers[index] !== null) {
        if (q.correct_answer_index !== undefined) {
          if (answers[index] === q.correct_answer_index) {
            correct++;
          }
        }
      }
    });
    const calculatedScore = Math.round((correct / questions.length) * 100);
    setScore(calculatedScore);
    return calculatedScore;
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    
    const answered = Object.keys(answers).length;
    const total = questions?.length || 0;
    const unanswered = total - answered;

    if (unanswered > 0) {
      setShowConfirmDialog(true);
      return;
    }

    await submitAssessmentFinalCall();
  };

  const submitAssessmentFinalCall = async () => {
    setIsSubmitting(true);
    const calculatedScore = calculateScore();

    try {
      for (let i = 0; i < questions.length; i++) {
        const question = questions[i];
        if (!question) continue;
        
        const answerKey = `${i}-${answers[i]}`;
        if (submittedQuestionsRef.current.has(answerKey)) continue;
        
        const answerValue = answers[i] !== undefined 
          ? String.fromCharCode(65 + answers[i]) 
          : null;
        const isMarked = markedQuestions.includes(i);
        const timeSpent = Math.floor((Date.now() - questionStartTime) / questions.length);
        
        try {
          await submitAnswer(
            attemptId,
            question.id,
            answerValue,
            timeSpent,
            isMarked
          );
        } catch (error) {
          console.error(`Failed to submit answer for question ${i}:`, error);
        }
      }

      const response = await submitAssessmentFinal(attemptId);
      
      setIsSubmitting(false);
      setShowConfirmDialog(false);
      
      showToast('Assessment submitted successfully!', 'success');
      
      setTimeout(() => {
        cleanup();
        router.back();
      }, 1500);
      
    } catch (error) {
      console.error('Error submitting assessment:', error);
      showToast('Failed to submit assessment. Please try again.', 'error');
      setIsSubmitting(false);
      setShowConfirmDialog(false);
    }
  };

  const currentQuestionData = questions?.[currentQuestion];
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions?.length || 0;
  const unansweredCount = totalQuestions - answeredCount;
  const isMarked = markedQuestions.includes(currentQuestion);
  const passingScore = assessment?.passing_score || 50;

  const getQuestionStatus = (index) => {
    if (index === currentQuestion) return 'current';
    if (markedQuestions.includes(index)) return 'marked';
    if (answers[index] !== undefined && answers[index] !== null) return 'answered';
    return 'unanswered';
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#16a34a" />
          <Text style={styles.loadingText}>Loading assessment...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !assessment) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Failed to load assessment</Text>
          <Text style={styles.errorSubText}>{error || "Assessment not found"}</Text>
          <TouchableOpacity 
            style={styles.errorButton}
            onPress={() => {
              cleanup();
              router.back();
            }}
          >
            <Text style={styles.errorButtonText}>Back to Courses</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => {
            if (isMountedRef.current) {
              setToast(null);
            }
          }} 
        />
      )}

      {/* Confirm Dialog */}
      {showConfirmDialog && (
        <Modal
          visible={showConfirmDialog}
          transparent
          animationType="fade"
          onRequestClose={() => setShowConfirmDialog(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalIconContainer}>
                <Ionicons name="alert-circle" size={32} color="#F59E0B" />
              </View>
              <Text style={styles.modalTitle}>Unanswered Questions</Text>
              <Text style={styles.modalMessage}>
                You have {unansweredCount} unanswered question{unansweredCount > 1 ? 's' : ''}. 
                Are you sure you want to submit?
              </Text>
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.modalCancelButton]}
                  onPress={() => setShowConfirmDialog(false)}
                >
                  <Text style={styles.modalCancelText}>Continue</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.modalSubmitButton]}
                  onPress={submitAssessmentFinalCall}
                >
                  <Text style={styles.modalSubmitText}>Submit Anyway</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBack}
          disabled={isSubmitting}
        >
          <Ionicons name="chevron-back" size={24} color="#1F3C32" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {assessment?.title || 'Assessment'}
          </Text>
          <Text style={styles.headerSubtitle}>
            Pass: {passingScore}%
          </Text>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.timerContainer}>
            <Ionicons name="time-outline" size={16} color="#1F2937" />
            <Text style={styles.timerText}>{timeRemaining}</Text>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>
              Question {currentQuestion + 1} of {totalQuestions}
            </Text>
            <Text style={styles.progressPercent}>
              {Math.round(((currentQuestion + 1) / totalQuestions) * 100)}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }]} />
          </View>
        </View>

        <View style={styles.questionCard}>
          <View style={styles.questionHeader}>
            <View style={styles.questionTypeBadge}>
              <Text style={styles.questionTypeText}>
                {currentQuestionData?.question_type === 'true_false' ? 'True/False' : 'Multiple Choice'}
              </Text>
            </View>
            {isMarked && (
              <View style={styles.markedBadge}>
                <Ionicons name="flag" size={12} color="#92400E" />
                <Text style={styles.markedText}>Marked</Text>
              </View>
            )}
          </View>

          <Text style={styles.questionNumber}>Question {currentQuestion + 1}</Text>
          <Text style={styles.questionText}>
            {currentQuestionData?.question_text || 'Question not available'}
          </Text>

          <View style={styles.optionsContainer}>
            {currentQuestionData?.options?.map((option, index) => {
              const isSelected = answers[currentQuestion] === index;
              const letter = String.fromCharCode(65 + index);
              
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionItem,
                    isSelected && styles.optionSelected,
                  ]}
                  onPress={() => handleAnswerSelect(currentQuestion, index)}
                  disabled={isSubmitting || submittingAnswer}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.optionLetter,
                    isSelected && styles.optionLetterSelected,
                  ]}>
                    <Text style={[
                      styles.optionLetterText,
                      isSelected && styles.optionLetterTextSelected,
                    ]}>
                      {letter}
                    </Text>
                  </View>
                  <Text style={[
                    styles.optionText,
                    isSelected && styles.optionTextSelected,
                  ]}>
                    {option}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color="#16a34a" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.buttonRow}>
          <View style={styles.leftButtons}>
            <TouchableOpacity
              style={[styles.actionButton, currentQuestion === 0 && styles.disabledButton]}
              onPress={() => navigateToQuestion(currentQuestion - 1)}
              disabled={currentQuestion === 0 || submittingAnswer}
            >
              <Ionicons name="chevron-back" size={16} color={currentQuestion === 0 ? '#9CA3AF' : '#374151'} />
              <Text style={[styles.actionButtonText, currentQuestion === 0 && styles.disabledText]}>Prev</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.markButton, isMarked && styles.markButtonActive]}
              onPress={handleMarkReview}
              disabled={submittingAnswer}
            >
              <Ionicons name="bookmark" size={16} color={isMarked ? '#FFF' : '#F59E0B'} />
              <Text style={[styles.actionButtonText, isMarked && styles.markButtonTextActive]}>
                {isMarked ? 'Unmark' : 'Mark'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.saveButton]}
              onPress={handleSaveProgress}
              disabled={submittingAnswer}
            >
              {submittingAnswer ? (
                <ActivityIndicator size="small" color="#374151" />
              ) : (
                <>
                  <Ionicons name="save-outline" size={16} color="#374151" />
                  <Text style={styles.actionButtonText}>Save</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.nextButton, currentQuestion === totalQuestions - 1 && styles.disabledButton]}
            onPress={() => navigateToQuestion(currentQuestion + 1)}
            disabled={currentQuestion === totalQuestions - 1 || submittingAnswer}
          >
            <Text style={styles.nextButtonText}>Next</Text>
            <Ionicons name="chevron-forward" size={16} color="#FFF" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[styles.submitButton, (isSubmitting || submittingAnswer) && styles.disabledButton]}
          onPress={handleSubmit}
          disabled={isSubmitting || submittingAnswer}
        >
          {isSubmitting ? (
            <>
              <ActivityIndicator size="small" color="#FFF" />
              <Text style={styles.submitButtonText}>Submitting...</Text>
            </>
          ) : (
            <>
              <Ionicons name="send-outline" size={16} color="#FFF" />
              <Text style={styles.submitButtonText}>Submit Assessment</Text>
            </>
          )}
        </TouchableOpacity>
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="stats-chart" size={18} color="#1F2937" />
            <Text style={styles.summaryTitle}>Assessment Summary</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Questions</Text>
            <Text style={styles.summaryValue}>{totalQuestions}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: '#16a34a' }]}>Answered</Text>
            <Text style={[styles.summaryValue, { color: '#16a34a' }]}>{answeredCount}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: '#EF4444' }]}>Unanswered</Text>
            <Text style={[styles.summaryValue, { color: '#EF4444' }]}>{unansweredCount}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: '#F59E0B' }]}>Marked for Review</Text>
            <Text style={[styles.summaryValue, { color: '#F59E0B' }]}>{markedQuestions.length}</Text>
          </View>
        </View>
        <View style={styles.navigatorCard}>
          <View style={styles.navigatorHeader}>
            <Ionicons name="grid-outline" size={18} color="#1F2937" />
            <Text style={styles.navigatorTitle}>Question Navigator</Text>
          </View>
          <View style={styles.navigatorGrid}>
            {Array.from({ length: totalQuestions }).map((_, i) => {
              const status = getQuestionStatus(i);
              let bgColor = '#F3F4F6';
              let textColor = '#6B7280';
              let borderColor = '#D1D5DB';
              
              if (status === 'current') {
                bgColor = '#16a34a';
                textColor = '#FFF';
                borderColor = '#16a34a';
              } else if (status === 'marked') {
                bgColor = '#FCD34D';
                textColor = '#78350F';
                borderColor = '#FCD34D';
              } else if (status === 'answered') {
                bgColor = '#D1FAE5';
                textColor = '#065F46';
                borderColor = '#6EE7B7';
              }
              
              return (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.navigatorItem,
                    { backgroundColor: bgColor, borderColor: borderColor }
                  ]}
                  onPress={() => navigateToQuestion(i)}
                  disabled={submittingAnswer}
                >
                  <Text style={[styles.navigatorText, { color: textColor }]}>
                    {i + 1}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#16a34a' }]} />
              <Text style={styles.legendText}>Current</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#D1FAE5' }]} />
              <Text style={styles.legendText}>Answered</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FCD34D' }]} />
              <Text style={styles.legendText}>Marked</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#D1D5DB' }]} />
              <Text style={styles.legendText}>Unanswered</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
container: {
    flex: 1,
    backgroundColor: '#ffff',
    position: 'relative', 
    
},
safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  errorSubText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
    textAlign: 'center',
  },
  errorButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#16a34a',
    borderRadius: 8,
  },
  errorButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  toastContainer: {
    position: 'absolute',
    top: 60,
    right: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 100,
  },
  toastIconContainer: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  toastIcon: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  toastMessage: {
    flex: 1,
    color: '#FFF',
    fontSize: 13,
    fontWeight: '500',
  },
  toastClose: {
    paddingHorizontal: 8,
  },
  toastCloseText: {
    color: '#FFF',
    fontSize: 18,
  },
header: {
  position: 'absolute', 
  top: 0, 
  left: 0, 
  right: 0, 
  zIndex: 10, 
  flexDirection: 'row',
  alignItems: 'center',
  paddingHorizontal: 16,
  paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
  paddingBottom: 10,
  backgroundColor: '#FFF',
  borderBottomWidth: 1,
  borderBottomColor: '#F0F0F0',
},
  backButton: {
    padding: 4,
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: 10,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#16a34a',
    fontWeight: '500',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  timerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F2937',
  },
scrollView: {
  flex: 1,
  paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
},
 scrollContent: {
    paddingHorizontal: 16,
},
  progressContainer: {
    marginTop: 14,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#16a34a',
    borderRadius: 2,
  },
  questionCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  questionTypeBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  questionTypeText: {
    fontSize: 11,
    color: '#065F46',
    fontWeight: '600',
  },
  markedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3,
  },
  markedText: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
  },
  questionNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: '#16a34a',
    marginBottom: 6,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    lineHeight: 24,
    marginBottom: 14,
  },
  optionsContainer: {
    gap: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    backgroundColor: '#FFF',
    gap: 10,
  },
  optionSelected: {
    borderColor: '#16a34a',
    backgroundColor: '#F0FDF4',
  },
  optionLetter: {
    width: 26,
    height: 26,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLetterSelected: {
    borderColor: '#16a34a',
    backgroundColor: '#D1FAE5',
  },
  optionLetterText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  optionLetterTextSelected: {
    color: '#16a34a',
  },
  optionText: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
  },
  optionTextSelected: {
    color: '#16a34a',
    fontWeight: '500',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    flexWrap: 'wrap',
  },
  leftButtons: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFF',
    gap: 4,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledText: {
    color: '#9CA3AF',
  },
  markButton: {
    borderColor: '#FCD34D',
    backgroundColor: '#FFFBEB',
  },
  markButtonActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  markButtonTextActive: {
    color: '#FFF',
  },
  saveButton: {
    borderColor: '#D1D5DB',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#16a34a',
    gap: 4,
  },
  nextButtonText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#16a34a',
    marginTop: 14,
    gap: 6,
  },
  submitButtonText: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  summaryLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  navigatorCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  navigatorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  navigatorTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  navigatorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  navigatorItem: {
    width: 34,
    height: 34,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  navigatorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 11,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 20,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  modalIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 6,
  },
  modalMessage: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 18,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelButton: {
    backgroundColor: '#F3F4F6',
  },
  modalCancelText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 13,
  },
  modalSubmitButton: {
    backgroundColor: '#16a34a',
  },
  modalSubmitText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 13,
  },
  bottomSpacer: {
    height: 20,
  },
});