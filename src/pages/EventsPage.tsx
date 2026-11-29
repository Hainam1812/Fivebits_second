import { vietnamTaskGroup, vietnamDateKey } from '../domain/vietnamCalendar.js';
import { CAMPUS_EVENTS } from '../data/events.js';
import { TaskWorkflowControls } from '../components/game/TaskWorkflowControls.js';
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGame } from '../store/GameContext.js';
import { selectActiveEvents } from '../store/selectors.js';
import { EXAMS } from '../data/exams/index.js';
import { ExamDef, ExamQuestion } from '../data/exams/types.js';
import { PersonalExamGoal } from '../store/types.js';
import { pickExamQuestions, calculateExamHearts, gradeExamSession, deleteExamSchedule } from '../domain/exams.js';
import { saveStateToStorageImmediate } from '../store/persistence.js';
import { CharacterSprite } from '../components/game/CharacterSprite.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import { Modal } from '../components/ui/Modal.js';
import { DifficultyBadge } from '../components/ui/Badge.js';
import { CATEGORY_HEX, getCategorySlug, getEventCategorySlug } from '../domain/themeColors.js';

import {
  CalendarCheck2,
  Swords,
  Calendar,
  Heart,
  Clock,
  Check,
  AlertCircle,
  Trophy,
  Sparkles,
  ChevronRight,
  Trash2,
  Plus,
} from 'lucide-react';

export const EventsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, dispatch, now } = useGame();

  const currentTab = searchParams.get('tab') || 'events';

  const setTab = (tab: string) => {
    searchParams.set('tab', tab);
    setSearchParams(searchParams);
  };

  const taskGroup = vietnamTaskGroup(now);
  const activeEvents = selectActiveEvents(state, now).filter(({event}) => event.scheduleType !== 'weekly' || event.id === (taskGroup === 'WEEKEND' ? 'ev-weekend-boss' : 'ev-study-marathon'));
  const eventHistory = state.completions.filter(c => c.kind === 'event' || c.kind === 'eventClear').slice().reverse();

  // Exam Arena State
  const [selectedExam, setSelectedExam] = useState<ExamDef | null>(null);
  const [isExamActive, setIsExamActive] = useState(false);
  const [examQuestions, setExamQuestions] = useState<ExamQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [hearts, setHearts] = useState(4);
  const [bossHp, setBossHp] = useState(1000);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [timerSec, setTimerSec] = useState(30);
  const [isQuestionAnswered, setIsQuestionAnswered] = useState(false);
  const [examResult, setExamResult] = useState<any | null>(null);

  // Personal Exam Goal state
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDate, setNewGoalDate] = useState('');
  const [goalError, setGoalError] = useState<string | null>(null);
  const [examToDelete, setExamToDelete] = useState<PersonalExamGoal | null>(null);

  const confirmDeleteExam = () => {
    if (!examToDelete) return;
    const examId = examToDelete.id;
    // 1. Dispatch action to state
    dispatch({ type: 'REMOVE_PERSONAL_EXAM', payload: { id: examId } });
    // 2. Immediately persist to localStorage to guarantee synchronization
    const updatedExams = deleteExamSchedule(state.personalExams, examId);
    saveStateToStorageImmediate({
      ...state,
      personalExams: updatedExams,
    });
    // 3. Clear modal
    setExamToDelete(null);
  };


  // Keyboard shortcut listener (keys 1, 2, 3, 4) during exam
  useEffect(() => {
    if (!isExamActive || isQuestionAnswered || examResult) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 4) {
        handleAnswer(num - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExamActive, isQuestionAnswered, examResult, currentQIndex, examQuestions]);

  // Exam 30-second timer countdown
  useEffect(() => {
    if (!isExamActive || isQuestionAnswered || examResult) return;

    const timer = setInterval(() => {
      setTimerSec(prev => {
        if (prev <= 1) {
          // Timeout counts as incorrect answer
          handleAnswer(-1);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isExamActive, isQuestionAnswered, examResult, currentQIndex]);

  const startExam = (exam: ExamDef) => {
    const questions = pickExamQuestions(exam, 10);
    const initialHearts = calculateExamHearts(10, exam.passPercentage);
    setSelectedExam(exam);
    setExamQuestions(questions);
    setCurrentQIndex(0);
    setHearts(initialHearts);
    setBossHp(exam.bossHp);
    setUserAnswers({});
    setTimerSec(exam.timeLimitSecPerQuestion);
    setIsQuestionAnswered(false);
    setExamResult(null);
    setIsExamActive(true);
  };

  const handleAnswer = (optionIndex: number) => {
    if (isQuestionAnswered || !selectedExam) return;

    const currentQ = examQuestions[currentQIndex];
    const isCorrect = optionIndex === currentQ.correctIndex;

    const updatedAnswers = { ...userAnswers, [currentQ.id]: optionIndex };
    setUserAnswers(updatedAnswers);
    setIsQuestionAnswered(true);

    if (isCorrect) {
      setBossHp(prev => Math.max(0, prev - Math.round(selectedExam.bossHp / 10)));
    } else {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      if (nextHearts <= 0) {
        // Game Over early!
        setTimeout(() => {
          finishExam(updatedAnswers);
        }, 1200);
        return;
      }
    }
  };

  const nextQuestion = () => {
    if (!selectedExam) return;
    if (currentQIndex + 1 < examQuestions.length) {
      setCurrentQIndex(prev => prev + 1);
      setIsQuestionAnswered(false);
      setTimerSec(selectedExam.timeLimitSecPerQuestion);
    } else {
      finishExam(userAnswers);
    }
  };

  const finishExam = (finalAnswers: Record<string, number>) => {
    if (!selectedExam) return;
    const result = gradeExamSession(state, selectedExam, finalAnswers, examQuestions, now);
    dispatch({
      type: 'RECORD_EXAM_RESULT',
      payload: {
        historyEntry: result.historyEntry,
        addedCompletions: result.addedCompletions,
        notifications: result.notifications,
      },
    });
    setExamResult(result);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) {
      setGoalError('Vui lòng nhập tên kỳ thi/môn học.');
      return;
    }
    if (!newGoalDate) {
      setGoalError('Vui lòng chọn ngày thi.');
      return;
    }
    dispatch({
      type: 'ADD_PERSONAL_EXAM',
      payload: { title: newGoalTitle.trim(), examDate: newGoalDate },
    });
    setNewGoalTitle('');
    setNewGoalDate('');
    setGoalError(null);
  };

  return (
    <div className="space-y-6">
      {/* Title & Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#F3EFE6] flex items-center gap-2">
            <CalendarCheck2 className="w-6 h-6 text-[#E8C27A]" />
            <span>Sự Kiện & Đấu Trường Thi Cử</span>
          </h1>
          <p className="text-caption sm:text-body font-body text-[#9AA0BD] mt-1">
            Nhiệm vụ theo mùa giải, boss battle ôn thi và lịch trình học thuật cá nhân
          </p>
        </div>

        {/* Tab switchers */}
        <div className="event-tabs flex items-center gap-1.5 p-1.5 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] w-full sm:w-auto overflow-x-auto">
          {[
            { id: 'events', label: 'Sự Kiện Mùa', icon: Calendar },
            { id: 'exams', label: 'Đấu Trường Thi', icon: Swords },
            { id: 'schedule', label: 'Lịch Thi Của Tôi', icon: CalendarCheck2 },
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] border-2 text-caption font-body font-bold transition-colors whitespace-nowrap cursor-pointer select-none min-h-[38px] ${
                  currentTab === t.id
                    ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                    : 'border-transparent text-[#9AA0BD] hover:text-[#F3EFE6] hover:bg-[#1F2650]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="event-schedule-banner flex flex-wrap items-center gap-3 rounded-[8px] border-2 border-[#2DD4E6] bg-[#161B33] p-4 shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]">
        <strong className="font-display text-[#2DD4E6] tracking-wide">{taskGroup} TASKS</strong>
        <span className="text-caption font-body text-[#9AA0BD]">{vietnamDateKey(now)} · Giờ Việt Nam</span>
      </div>
      <details className="rounded-[8px] border-2 border-[#070A15] bg-[#161B33] p-4 shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]">
        <summary className="cursor-pointer text-caption font-body font-bold text-[#F3EFE6]">
          Lịch sử nhiệm vụ sự kiện (<span className="font-num text-[#E8C27A]">{eventHistory.length}</span>)
        </summary>
        <div className="mt-3 space-y-2 font-body">
          {eventHistory.length === 0 ? (
            <p className="text-caption text-[#9AA0BD]">Chưa có nhiệm vụ hoàn thành.</p>
          ) : (
            eventHistory.map(c => (
              <div key={c.key} className="text-caption border-t-2 border-[#070A15] pt-2">
                <strong className="text-[#F3EFE6]">
                  {CAMPUS_EVENTS.flatMap(e => e.tasks).find(t => t.id === c.questId)?.name || 'Thưởng hoàn thành sự kiện'}
                </strong>
                <p className="text-[#9AA0BD]">
                  {new Date(c.completedAt).toLocaleString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh'})} ·{' '}
                  <span className="font-num text-[#E8C27A]">+{c.xp} XP</span>
                </p>
              </div>
            ))
          )}
        </div>
      </details>
      {/* Tab 1: Seasonal Events */}
      {currentTab === 'events' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeEvents.map(({ event, isActive, daysRemaining, completedTaskIds, isCleared, progressPercent }) => (
              <Card
                key={event.id}
                variant={isActive ? 'gold' : 'surface'}
                category={isActive ? undefined : getEventCategorySlug(event.accentColor)}
                className="p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[12px] font-bold uppercase font-body px-2 py-0.5 rounded-[4px] border-2 ${
                          isActive
                            ? 'bg-[#070A15] text-[#E8C27A] border-[#E8C27A]'
                            : 'bg-[#1F2650] text-[#9AA0BD] border-[#070A15]'
                        }`}
                      >
                        {isActive ? `Đang diễn ra • Còn ${daysRemaining} ngày` : 'Sắp diễn ra'}
                      </span>
                      {isCleared && (
                        <span className="text-[12px] font-bold px-2 py-0.5 rounded-[4px] bg-[#070A15] text-[#34D3A0] border-2 border-[#34D3A0] font-display">
                          CLEARED
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold font-heading text-lg text-[#F3EFE6] mt-2">
                      {event.title}
                    </h3>
                  </div>
                  <span className="text-caption font-bold font-body text-[#E8C27A] shrink-0">
                    <span className="font-num">+{event.clearBonusXp} XP</span> Bonus
                  </span>
                </div>

                <p className="text-caption font-body text-[#9AA0BD] leading-relaxed">
                  {event.description}
                </p>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-caption text-[#9AA0BD] font-body">
                    <span>Tiến độ sự kiện</span>
                    <span className="font-num text-[#F3EFE6]">
                      {completedTaskIds.length}/{event.tasks.length} ({progressPercent}%)
                    </span>
                  </div>
                  <div className="pixel-progress-track">
                    <div
                      className="pixel-progress-fill"
                      style={{ '--bar-fill': '#E8C27A', width: `${progressPercent}%` } as React.CSSProperties}
                    />
                  </div>
                </div>

                {/* Tasks inside this event */}
                <div className="space-y-2 pt-2 border-t-2 border-[#070A15]">
                  <div className="text-[12px] font-bold font-body text-[#9AA0BD] uppercase tracking-wider">
                    Nhiệm vụ sự kiện:
                  </div>
                  {event.tasks.map(t => {
                    const isDone = completedTaskIds.includes(t.id);
                    return (
                      <div
                        key={t.id}
                        className={`event-workflow-card p-3 rounded-[8px] border-2 flex flex-col gap-3 text-caption font-body ${
                          isDone
                            ? 'bg-[#1F2650] border-[#34D3A0] text-[#F3EFE6]'
                            : 'bg-[#0A0E1B] border-[#070A15] text-[#F3EFE6]'
                        }`}
                      >
                        <div>
                          <div className="font-bold flex items-center gap-1.5">
                            {isDone && <Check className="w-3.5 h-3.5 text-[#34D3A0]" />}
                            <span>{t.name}</span>
                          </div>
                          <p className="text-caption text-[#9AA0BD] mt-0.5">{t.condition}</p>
                        </div>

                        {isActive && <TaskWorkflowControls title={t.name} completed={isDone} active={state.activeTasks[t.id]} onStart={() => dispatch({type:'START_TASK',payload:{questId:t.id}})} onComplete={() => dispatch({type:'COMPLETE_EVENT_TASK',payload:{eventId:event.id,taskId:t.id}})} />}

                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Exam Arena */}
      {currentTab === 'exams' && (
        <div className="space-y-6">
          {!isExamActive ? (
            /* Exam Selection Grid */
            <div className="space-y-4">
              <div className="p-4 rounded-[8px] bg-[#161B33] border-2 border-[#E8C27A] text-caption font-body text-[#F3EFE6] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#E8C27A] mt-0.5" />
                <span>
                  <strong className="text-[#E8C27A]">Lưu ý:</strong> Đề ôn tập trắc nghiệm mô phỏng mang tính tham khảo tự học, không phải đề thi chính thức của trường. Mỗi kỳ thi gồm 10 câu ngẫu nhiên, đạt 70% để vượt qua và nhận thưởng XP!
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {EXAMS.map(exam => {
                  const passKey = `exam:${exam.id}:pass`;
                  const isPassed = state.completions.some(c => c.key === passKey);
                  const perfectKey = `exam:${exam.id}:perfect`;
                  const isPerfect = state.completions.some(c => c.key === perfectKey);

                  const historyForExam = state.examHistory.filter(h => h.examId === exam.id);
                  const bestRun = historyForExam.reduce((best, cur) => (cur.score > (best?.score || 0) ? cur : best), historyForExam[0]);
                  const catColor = CATEGORY_HEX[getCategorySlug(exam.category)];

                  return (
                    <Card key={exam.id} variant="surface" category={exam.category} className="p-5 space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className="px-2 py-0.5 rounded-[4px] border-2 bg-[#1F2650] text-[12px] font-bold text-[#F3EFE6] uppercase font-display tracking-wider"
                              style={{ borderColor: catColor }}
                            >
                              {exam.category}
                            </span>
                            {isPassed && (
                              <span className="text-[12px] font-bold px-2 py-0.5 rounded-[4px] bg-[#070A15] text-[#34D3A0] border-2 border-[#34D3A0] font-display">
                                PASSED ({bestRun?.grade || 'C'})
                              </span>
                            )}
                            {isPerfect && (
                              <span className="text-[12px] font-bold px-2 py-0.5 rounded-[4px] bg-[#070A15] text-[#E8C27A] border-2 border-[#E8C27A] font-display">
                                PERFECT S
                              </span>
                            )}
                          </div>
                          <h3 className="font-bold font-heading text-lg text-[#F3EFE6] mt-1.5">
                            {exam.title}
                          </h3>
                        </div>

                        <span className="px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#070A15] text-caption font-bold text-[#E8C27A] font-num shrink-0">
                          +50 XP
                        </span>
                      </div>

                      <p className="text-caption font-body text-[#9AA0BD] leading-relaxed">
                        {exam.shortDesc}
                      </p>

                      <div className="p-3 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] text-caption font-body text-[#F3EFE6] flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[#9AA0BD]">Trùm bảo vệ:</span> <strong>{exam.bossName}</strong>
                        </div>
                        <div className="text-caption text-[#9AA0BD]">
                          <span className="font-num text-[#F3EFE6]">10</span> câu • <span className="font-num text-[#F3EFE6]">30s</span>/câu • Đạt <span className="font-num text-[#E8C27A]">70%</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-caption font-body text-[#9AA0BD]">
                          Đã thi: <strong className="text-[#F3EFE6]"><span className="font-num">{historyForExam.length}</span> lần</strong>
                        </span>
                        <Button
                          variant={isPassed ? 'secondary' : 'gold'}
                          className="whitespace-nowrap"
                          icon={<Swords className="w-4 h-4" />}
                          onClick={() => startExam(exam)}
                        >
                          {isPassed ? 'Thi lại cải thiện' : 'Vào Đấu Trường'}
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ) : examResult ? (
            /* Results Screen */
            <Card variant="gold" className="p-6 text-center space-y-6 max-w-lg mx-auto">
              <div className="space-y-2">
                <div className="w-16 h-16 mx-auto rounded-[8px] bg-[#070A15] border-[3px] border-[#E8C27A] flex items-center justify-center text-3xl font-black font-display text-[#E8C27A] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]">
                  {examResult.historyEntry.grade}
                </div>
                <h2 className="text-2xl font-black font-heading text-[#F3EFE6]">
                  {examResult.historyEntry.passed ? 'CHIẾN THẮNG TRÙM CUỐI!' : 'THẤT BẠI TRONG ĐẤU TRƯỜNG'}
                </h2>
                <p className="text-body font-body text-[#9AA0BD]">
                  Điểm số:{' '}
                  <strong className="text-[#E8C27A] font-num">
                    {examResult.historyEntry.score}/{examResult.historyEntry.totalQuestions} ({examResult.historyEntry.percentage}%)
                  </strong>
                </p>
              </div>

              {examResult.addedCompletions.length > 0 && (
                <div className="p-3 bg-[#070A15] border-2 border-[#34D3A0] rounded-[8px] text-caption text-[#34D3A0] font-body font-bold">
                  Thưởng lần đầu: <span className="font-num">+{examResult.addedCompletions.reduce((s: any, c: any) => s + c.xp, 0)} XP</span> đã ghi vào sổ cái!
                </div>
              )}

              {/* Review wrong answers */}
              {examResult.historyEntry.wrongQuestionIds.length > 0 && (
                <div className="text-left space-y-3 pt-3 border-t-2 border-[#070A15] max-h-60 overflow-y-auto">
                  <div className="text-caption font-bold font-body uppercase text-[#9AA0BD]">
                    Xem lại câu trả lời chưa đúng:
                  </div>
                  {examQuestions
                    .filter(q => examResult.historyEntry.wrongQuestionIds.includes(q.id))
                    .map(q => (
                      <div key={q.id} className="p-3 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] text-caption font-body space-y-1">
                        <div className="font-bold text-[#F3EFE6]">{q.question}</div>
                        <div className="text-[#34D3A0] font-semibold">
                          Đáp án đúng: {q.options[q.correctIndex]}
                        </div>
                        <div className="text-[#9AA0BD] text-caption">{q.explanation}</div>
                      </div>
                    ))}
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="secondary" fullWidth onClick={() => setIsExamActive(false)}>
                  Rời Đấu Trường
                </Button>
                {selectedExam && (
                  <Button variant="gold" fullWidth onClick={() => startExam(selectedExam)}>
                    Thi Lại
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            /* Live Boss Battle Quiz Screen */
            selectedExam && (
              <div className="space-y-5 max-w-2xl mx-auto">
                {/* Boss Battle HUD */}
                <div className="p-4 rounded-[10px] bg-[#161B33] border-[3px] border-[#070A15] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)] flex items-center justify-between gap-4">
                  {/* Player HP / Hearts */}
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-12 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] flex items-center justify-center">
                      <CharacterSprite characterId={state.profile.characterId} scale={0.7} />
                    </div>
                    <div>
                      <div className="text-caption text-[#9AA0BD] font-body font-bold">Người Chơi</div>
                      <div className="flex gap-1 text-[#FF6B81] text-body">
                        {Array.from({ length: Math.max(0, hearts) }).map((_, i) => (
                          <Heart key={i} className="w-4 h-4 fill-[#FF6B81] text-[#FF6B81]" />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 30-sec Timer */}
                  <div className="flex flex-col items-center">
                    <div className="w-11 h-11 rounded-[8px] bg-[#070A15] border-2 border-[#E8C27A] flex items-center justify-center font-num text-body font-bold text-[#E8C27A]">
                      {timerSec}
                    </div>
                    <span className="text-caption text-[#9AA0BD] font-body mt-0.5">Giây</span>
                  </div>

                  {/* Boss Info & HP */}
                  <div className="text-right flex items-center gap-2">
                    <div>
                      <div className="text-caption text-[#E8C27A] font-heading font-bold">{selectedExam.bossName}</div>
                      <div className="text-caption font-bold font-body text-[#F3EFE6]">
                        Máu: <span className="font-num">{bossHp} HP</span>
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-[8px] bg-[#1F2650] border-2 border-[#E8C27A] flex items-center justify-center text-xl">
                      👹
                    </div>
                  </div>
                </div>

                {/* Question Card */}
                {examQuestions[currentQIndex] && (
                  <Card variant="surface" className="p-6 space-y-4">
                    <div className="flex items-center justify-between text-caption text-[#9AA0BD] font-body font-bold">
                      <span>
                        CÂU <span className="font-num text-[#E8C27A]">{currentQIndex + 1}/{examQuestions.length}</span>
                      </span>
                      <span>Chủ đề: {examQuestions[currentQIndex].topic}</span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-[#F3EFE6] font-heading leading-relaxed">
                      {examQuestions[currentQIndex].question}
                    </h3>

                    {/* Options (1-4) */}
                    <div className="grid grid-cols-1 gap-2.5 pt-2">
                      {examQuestions[currentQIndex].options.map((option, idx) => {
                        const isChosen = userAnswers[examQuestions[currentQIndex].id] === idx;
                        const isCorrectOption = idx === examQuestions[currentQIndex].correctIndex;

                        let btnStyle = 'bg-[#0A0E1B] border-[#070A15] text-[#F3EFE6] hover:border-[#E8C27A]';
                        if (isQuestionAnswered) {
                          if (isCorrectOption) {
                            btnStyle = 'bg-[#1F2650] border-[#34D3A0] text-[#34D3A0] font-bold';
                          } else if (isChosen) {
                            btnStyle = 'bg-[#1F2650] border-[#FF6B81] text-[#FF6B81]';
                          } else {
                            btnStyle = 'bg-[#0A0E1B] border-[#070A15] text-[#8E93AD]';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAnswer(idx)}
                            disabled={isQuestionAnswered}
                            className={`p-3.5 rounded-[8px] border-2 text-left text-caption sm:text-body font-body transition-colors flex items-center gap-3 cursor-pointer ${btnStyle}`}
                          >
                            <span className="w-7 h-7 rounded-[4px] bg-[#161B33] border-2 border-[#070A15] flex items-center justify-center font-num text-caption shrink-0">
                              {idx + 1}
                            </span>
                            <span className="flex-1">{option}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation feedback */}
                    {isQuestionAnswered && (
                      <div className="p-3.5 rounded-[8px] bg-[#1F2650] border-2 border-[#A99BFF] text-caption font-body text-[#F3EFE6] space-y-1">
                        <div className="font-bold text-[#E8C27A]">Giải thích:</div>
                        <div>{examQuestions[currentQIndex].explanation}</div>
                      </div>
                    )}

                    {/* Next Button */}
                    {isQuestionAnswered && (
                      <div className="pt-2">
                        <Button variant="primary" fullWidth onClick={nextQuestion}>
                          {currentQIndex + 1 < examQuestions.length ? 'Câu Tiếp Theo' : 'Xem Kết Quả Trận Đấu'}
                        </Button>
                      </div>
                    )}
                  </Card>
                )}
              </div>
            )
          )}
        </div>
      )}

      {/* Tab 3: Personal Exam Goals */}
      {currentTab === 'schedule' && (
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* Add Goal Form */}
          <Card variant="surface" className="p-5 space-y-4">
            <h3 className="font-bold font-heading text-base text-[#F3EFE6] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#E8C27A]" />
              <span>Thêm Môn Thi Sắp Tới</span>
            </h3>

            <form onSubmit={handleAddGoal} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newGoalTitle}
                  onChange={e => setNewGoalTitle(e.target.value)}
                  placeholder="Tên môn thi (VD: Vi Tích Phân 1, Python...)"
                  maxLength={40}
                  className="h-[44px] px-3.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-caption sm:text-body font-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C]"
                />
                <input
                  type="date"
                  value={newGoalDate}
                  onChange={e => setNewGoalDate(e.target.value)}
                  className="h-[44px] px-3.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-caption sm:text-body font-body text-[#F3EFE6] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C]"
                />
              </div>

              {goalError && <p className="text-caption text-[#FF8C6B] font-body font-medium">{goalError}</p>}

              <Button variant="gold" size="sm" type="submit" fullWidth>
                Lưu Lịch Thi (Đếm Ngược)
              </Button>
            </form>
          </Card>

          {/* List of goals */}
          <div className="space-y-3">
            <h3 className="font-bold font-heading text-body text-[#F3EFE6]">
              Danh Sách Lịch Thi Của Bạn (<span className="font-num text-[#E8C27A]">{state.personalExams.length}/10</span>)
            </h3>

            {state.personalExams.length === 0 ? (
              <p className="text-caption text-[#9AA0BD] font-body italic p-4 text-center rounded-[8px] bg-[#161B33] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]">
                Chưa có lịch thi nào được lưu. Hãy thêm môn thi sắp tới để nhận nhắc nhở ôn luyện!
              </p>
            ) : (
              state.personalExams.map(goal => {
                const targetDate = new Date(goal.examDate);
                const diffTime = targetDate.getTime() - now.getTime();
                const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                const isUrgent = daysLeft >= 0 && daysLeft <= 7;

                return (
                  <Card
                    key={goal.id}
                    variant={isUrgent ? 'gold' : 'surface'}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold font-heading text-body text-[#F3EFE6]">{goal.title}</div>
                      <div className="text-caption text-[#9AA0BD] font-body mt-0.5">
                        Ngày thi: <span className="font-num text-[#F3EFE6]">{goal.examDate}</span> •{' '}
                        {daysLeft > 0 ? (
                          <strong className={isUrgent ? 'text-[#E8C27A]' : 'text-[#F3EFE6]'}>
                            Còn <span className="font-num">{daysLeft}</span> ngày
                          </strong>
                        ) : daysLeft === 0 ? (
                          <strong className="text-[#FF8C6B] font-body font-extrabold">HÔM NAY!</strong>
                        ) : (
                          <span className="text-[#8E93AD]">Đã qua</span>
                        )}
                      </div>
                      {isUrgent && (
                        <p className="text-caption text-[#E8C27A] font-body mt-1">
                          ⚡ Còn dưới 7 ngày! Đừng quên ghé Đấu trường thi để luyện đề giữ phong độ nhé!
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isUrgent && (
                        <Button
                          variant="secondary"
                          size="sm"
                          className="whitespace-nowrap"
                          onClick={() => setTab('exams')}
                        >
                          Luyện đề
                        </Button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExamToDelete(goal)}
                        className="w-10 h-10 flex items-center justify-center text-[#9AA0BD] hover:text-[#FF8C6B] hover:bg-[#1F2650] border-2 border-transparent hover:border-[#FF8C6B] rounded-[8px] transition-colors cursor-pointer"
                        title={`Xóa lịch thi ${goal.title}`}
                        aria-label={`Xóa lịch thi ${goal.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Delete Exam Confirmation Modal (replaces browser confirm) */}
      <Modal
        isOpen={Boolean(examToDelete)}
        onClose={() => setExamToDelete(null)}
        title="Xác Nhận Xóa Lịch Thi"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-body font-body text-[#F3EFE6] leading-relaxed">
            Bạn có chắc chắn muốn xóa lịch thi môn{' '}
            <strong className="text-[#E8C27A] font-bold">{examToDelete?.title}</strong>?
          </p>
          <div className="p-3 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] text-caption font-body text-[#9AA0BD] space-y-1.5">
            <div>
              <span>Ngày thi: </span>
              <strong className="text-[#F3EFE6] font-num">{examToDelete?.examDate}</strong>
            </div>
            <div className="text-caption text-[#FF8C6B] flex items-center gap-1.5">
              <span>⚠️</span>
              <span>Dữ liệu lịch thi này sẽ được xóa hoàn toàn khỏi hệ thống lưu trữ ngay lập tức.</span>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t-2 border-[#070A15]">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setExamToDelete(null)}
            >
              Hủy Bỏ
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={confirmDeleteExam}
            >
              Xác Nhận Xóa
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

