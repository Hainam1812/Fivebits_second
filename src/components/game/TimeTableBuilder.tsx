import React, { useState } from 'react';
import { useGame } from '../../store/GameContext.js';
import { CourseSlot, DayOfWeek } from '../../store/types.js';
import {
  DAYS_OF_WEEK,
  PERIODS,
  SAMPLE_COURSES,
  renderGrid,
  getCourseColor,
  addCourse,
  removeCourse,
  saveToStorage,
  findConflictingCourses,
} from '../../domain/timetable.js';
import { saveStateToStorageImmediate } from '../../store/persistence.js';
import { Card } from '../ui/Card.js';
import { Button } from '../ui/Button.js';
import { Modal } from '../ui/Modal.js';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  MapPin,
  User,
  BookOpen,
  AlertTriangle,
  Sparkles,
  Layers,
  ChevronDown,
  CalendarDays,
  Coffee,
} from 'lucide-react';

interface TimeTableBuilderProps {
  onGoToMap?: () => void;
}

export const TimeTableBuilder: React.FC<TimeTableBuilderProps> = () => {
  const { state, dispatch } = useGame();
  const timetable = state.timetable || [];

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [day, setDay] = useState<DayOfWeek>('mon');
  const [startPeriod, setStartPeriod] = useState<number>(1);
  const [endPeriod, setEndPeriod] = useState<number>(3);
  const [room, setRoom] = useState('');
  const [lecturer, setLecturer] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Selected Day View for Mobile (or 'all' for full week grid)
  const [selectedDayView, setSelectedDayView] = useState<DayOfWeek | 'all'>('all');

  // Deletion Confirmation States
  const [courseToDelete, setCourseToDelete] = useState<CourseSlot | null>(null);
  const [isClearAllOpen, setIsClearAllOpen] = useState(false);

  // Conflict Check (detect any overlapping periods on the selected day)
  const conflictingSlots = findConflictingCourses(timetable, day, startPeriod, endPeriod);

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Vui lòng nhập tên môn học.');
      return;
    }
    if (!code.trim()) {
      setFormError('Vui lòng nhập mã môn học (VD: CS101, MATH102).');
      return;
    }
    if (startPeriod > endPeriod) {
      setFormError('Tiết kết thúc phải lớn hơn hoặc bằng tiết bắt đầu.');
      return;
    }
    if (!room.trim()) {
      setFormError('Vui lòng nhập phòng học (VD: A1-204, B3-Lab).');
      return;
    }
    if (!lecturer.trim()) {
      setFormError('Vui lòng nhập tên giảng viên phụ trách.');
      return;
    }

    // Do not allow overlapping schedules: show explicit reminder
    if (conflictingSlots.length > 0) {
      const dayLabel = DAYS_OF_WEEK.find(d => d.id === day)?.label || day;
      const conflictNames = conflictingSlots
        .map(c => `"${c.name}" (${c.code}, Tiết ${c.startPeriod}-${c.endPeriod})`)
        .join(', ');
      setFormError(
        `Lịch học bị trùng! Đã có môn ${conflictNames} trên ${dayLabel}. Thời khóa biểu không cho phép trùng lịch (overlap). Vui lòng chọn tiết khác hoặc xóa môn học cũ.`
      );
      return;
    }

    const newSlot: Omit<CourseSlot, 'id'> = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      day,
      startPeriod,
      endPeriod,
      room: room.trim(),
      lecturer: lecturer.trim(),
    };

    // 1. Dispatch action to store
    dispatch({ type: 'ADD_COURSE', payload: { course: newSlot } });

    // 2. Immediate persist
    const nextList = addCourse(timetable, newSlot, { preventOverlap: true });
    saveStateToStorageImmediate({
      ...state,
      timetable: nextList,
    });

    // Reset form fields
    setName('');
    setCode('');
    setRoom('');
    setLecturer('');
    setFormError(null);
    setIsFormOpen(false);
  };

  const confirmDeleteCourse = () => {
    if (!courseToDelete) return;
    const courseId = courseToDelete.id;

    // 1. Dispatch to reducer
    dispatch({ type: 'REMOVE_COURSE', payload: { id: courseId } });

    // 2. Immediate save to localStorage
    const updated = removeCourse(timetable, courseId);
    saveStateToStorageImmediate({
      ...state,
      timetable: updated,
    });

    setCourseToDelete(null);
  };

  const handleLoadSample = () => {
    let nextList = [...timetable];
    for (const sample of SAMPLE_COURSES) {
      nextList = addCourse(nextList, sample, { preventOverlap: true });
    }
    dispatch({ type: 'SET_TIMETABLE', payload: { courses: nextList } });
    saveStateToStorageImmediate({
      ...state,
      timetable: nextList,
    });
  };

  const handleClearAll = () => {
    dispatch({ type: 'SET_TIMETABLE', payload: { courses: [] } });
    saveToStorage([]);
    saveStateToStorageImmediate({
      ...state,
      timetable: [],
    });
    setIsClearAllOpen(false);
  };

  // Render Grid Data
  const gridRows = renderGrid(timetable);

  // Group by day for statistics
  const dayStats = DAYS_OF_WEEK.map(d => ({
    ...d,
    count: timetable.filter(c => c.day === d.id).length,
  }));

  // Determine current day of week (Vietnamese locale)
  const todayJs = new Date().getDay(); // 0 is Sunday, 1 is Monday...
  const todayDayId: DayOfWeek =
    todayJs === 0 ? 'sun' : (['mon', 'tue', 'wed', 'thu', 'fri', 'sat'][todayJs - 1] as DayOfWeek);

  return (
    <div className="space-y-6 w-full min-w-0 max-w-full">
      {/* Top Banner / Actions */}
      <div className="pixel-frame flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-5 bg-[#161B33] border-[#2DD4E6] min-w-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-[4px] bg-[#070A15] text-[#2DD4E6] border-2 border-[#2DD4E6] text-caption font-bold font-display">
              CAMPUS SCHEDULE BUILDER
            </span>
            <span className="text-caption text-[#9AA0BD]">
              <span className="font-num text-[#E8C27A]">{timetable.length}</span> buổi học đã đăng ký
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-heading text-[#F3EFE6] mt-1 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[#2DD4E6] shrink-0" />
            <span>Thời Khóa Biểu Sinh Viên (12 Tiết)</span>
          </h2>
          <p className="text-caption sm:text-body text-[#9AA0BD] mt-0.5">
            Xây dựng lịch học tuần, tự động gộp các tiết liền kề và lưu trữ trực tiếp vào thiết bị của bạn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsFormOpen(prev => !prev)}
            className="flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Môn Học</span>
          </Button>

          {timetable.length === 0 ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLoadSample}
              className="flex items-center gap-1.5 text-caption"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E8C27A]" />
              <span>Nạp Lịch Mẫu Demo</span>
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsClearAllOpen(true)}
              className="flex items-center gap-1.5 text-caption text-[#FF8C6B] border-[#FF8C6B] hover:bg-[#1F2650]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa Hết</span>
            </Button>
          )}
        </div>
      </div>

      {/* Form Section: Add Course Slot */}
      {isFormOpen && (
        <Card variant="surface" category="University & AI" className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b-2 border-[#070A15]">
            <h3 className="font-bold font-heading text-base sm:text-lg text-[#F3EFE6] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#2DD4E6]" />
              <span>Đăng Ký Buổi Học Mới Vào Thời Khóa Biểu</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="text-caption text-[#9AA0BD] hover:text-[#F3EFE6] font-bold cursor-pointer"
            >
              Đóng form
            </button>
          </div>

          <form onSubmit={handleAddCourse} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {/* Tên môn học */}
              <div className="sm:col-span-2 space-y-1">
                <label className="text-caption font-bold text-[#F3EFE6]">
                  Tên Môn Học <span className="text-[#FF8C6B]">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="VD: Cấu Trúc Dữ Liệu & Giải Thuật"
                  maxLength={60}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C]"
                />
              </div>

              {/* Mã môn học */}
              <div className="space-y-1">
                <label className="text-caption font-bold text-[#F3EFE6]">
                  Mã Môn Học <span className="text-[#FF8C6B]">*</span>
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  placeholder="VD: IT002, MATH101"
                  maxLength={15}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] uppercase placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C]"
                />
              </div>

              {/* Thứ */}
              <div className="space-y-1">
                <label className="text-caption font-bold text-[#F3EFE6]">
                  Thứ Học <span className="text-[#FF8C6B]">*</span>
                </label>
                <select
                  value={day}
                  onChange={e => setDay(e.target.value as DayOfWeek)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] cursor-pointer"
                >
                  {DAYS_OF_WEEK.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tiết bắt đầu */}
              <div className="space-y-1">
                <label className="text-caption font-bold text-[#F3EFE6]">
                  Tiết Bắt Đầu (1 - 12) <span className="text-[#FF8C6B]">*</span>
                </label>
                <select
                  value={startPeriod}
                  onChange={e => {
                    const sp = parseInt(e.target.value, 10);
                    setStartPeriod(sp);
                    if (endPeriod < sp) setEndPeriod(sp);
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] cursor-pointer"
                >
                  {PERIODS.map(p => (
                    <option key={p.period} value={p.period}>
                      Tiết {p.period} ({p.time})
                    </option>
                  ))}
                </select>
              </div>

              {/* Tiết kết thúc */}
              <div className="space-y-1">
                <label className="text-caption font-bold text-[#F3EFE6]">
                  Tiết Kết Thúc (1 - 12) <span className="text-[#FF8C6B]">*</span>
                </label>
                <select
                  value={endPeriod}
                  onChange={e => setEndPeriod(parseInt(e.target.value, 10))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] cursor-pointer"
                >
                  {PERIODS.filter(p => p.period >= startPeriod).map(p => (
                    <option key={p.period} value={p.period}>
                      Tiết {p.period} ({p.time})
                    </option>
                  ))}
                </select>
              </div>

              {/* Phòng học */}
              <div className="space-y-1">
                <label className="text-caption font-bold text-[#F3EFE6]">
                  Phòng Học <span className="text-[#FF8C6B]">*</span>
                </label>
                <input
                  type="text"
                  value={room}
                  onChange={e => setRoom(e.target.value)}
                  placeholder="VD: C2-301, Lab A"
                  maxLength={30}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C]"
                />
              </div>

              {/* Giảng viên */}
              <div className="space-y-1">
                <label className="text-caption font-bold text-[#F3EFE6]">
                  Giảng Viên Phụ Trách <span className="text-[#FF8C6B]">*</span>
                </label>
                <input
                  type="text"
                  value={lecturer}
                  onChange={e => setLecturer(e.target.value)}
                  placeholder="VD: PGS. TS. Nguyễn Văn A"
                  maxLength={40}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C]"
                />
              </div>
            </div>

            {/* Overlap Conflict Reminder notice */}
            {conflictingSlots.length > 0 && (
              <div className="p-3.5 rounded-[8px] bg-[#070A15] border-2 border-[#FF8C6B] flex items-start gap-2.5 text-caption text-[#F3EFE6]">
                <AlertTriangle className="w-5 h-5 text-[#FF8C6B] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-[#FF8C6B] flex items-center gap-1.5 text-body">
                    <span>Lịch học bị trùng! Không thể lưu</span>
                  </div>
                  <div>
                    Đã có môn{' '}
                    <strong className="text-[#F3EFE6] font-semibold">
                      {conflictingSlots
                        .map(c => `"${c.name}" (${c.code}, Tiết ${c.startPeriod}-${c.endPeriod})`)
                        .join(', ')}
                    </strong>{' '}
                    vào thời gian này trên {DAYS_OF_WEEK.find(d => d.id === day)?.label}.
                  </div>
                  <div className="text-caption text-[#9AA0BD]">
                    Thời khóa biểu không cho phép trùng tiết (overlap). Vui lòng chọn tiết khác hoặc xóa môn học cũ trước.
                  </div>
                </div>
              </div>
            )}

            {formError && (
              <p className="text-caption text-[#FF8C6B] font-bold bg-[#070A15] border-2 border-[#FF8C6B] p-2.5 rounded-[6px]">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => setIsFormOpen(false)}
              >
                Hủy
              </Button>
              <Button
                variant={conflictingSlots.length > 0 ? 'secondary' : 'primary'}
                size="sm"
                type="submit"
                className={conflictingSlots.length > 0 ? 'border-[#FF8C6B] text-[#FF8C6B]' : ''}
              >
                {conflictingSlots.length > 0 ? 'Lịch Bị Trùng - Nhắc Nhở & Không Thể Lưu' : 'Lưu Môn Học Vào Thời Khóa Biểu'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Day Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-1 w-full min-w-0">
        <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1.5 bg-[#0A0E1B] p-1.5 rounded-[8px] border-2 border-[#070A15] w-full lg:w-auto min-w-0">
          <button
            type="button"
            onClick={() => setSelectedDayView('all')}
            className={`min-h-[44px] px-2 sm:px-3 py-1.5 rounded-[6px] border-2 text-caption font-bold transition-colors cursor-pointer flex items-center justify-center text-center whitespace-nowrap ${
              selectedDayView === 'all'
                ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                : 'bg-[#161B33] text-[#F3EFE6] border-[#070A15] hover:bg-[#1F2650]'
            }`}
          >
            <span className="sm:hidden">Cả Tuần</span>
            <span className="hidden sm:inline">Toàn Tuần (Lưới 7 Ngày)</span>
          </button>
          {dayStats.map(d => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDayView(d.id)}
              className={`min-h-[44px] px-2 sm:px-3 py-1.5 rounded-[6px] border-2 text-caption font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                selectedDayView === d.id
                  ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                  : 'bg-[#161B33] text-[#F3EFE6] border-[#070A15] hover:bg-[#1F2650]'
              } ${d.id === todayDayId && selectedDayView !== d.id ? 'border-[#E8C27A]' : ''}`}
            >
              <span>{d.shortLabel}</span>
              {d.count > 0 && (
                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#070A15] text-[10px] flex items-center justify-center font-num text-[#E8C27A] shrink-0">
                  {d.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-right hidden sm:block shrink-0">
          <span className="text-caption text-[#9AA0BD] font-bold">
            Hôm nay: <strong className="text-[#E8C27A]">{DAYS_OF_WEEK.find(d => d.id === todayDayId)?.label}</strong>
          </span>
        </div>
      </div>

      {/* Main Timetable Rendering */}
      {selectedDayView === 'all' ? (
        <>
          {/* Mobile Weekly Schedule (< 768px) */}
          <div className="md:hidden space-y-3 w-full min-w-0">
            {timetable.length === 0 ? (
              <div className="pixel-frame bg-[#161B33] p-5 text-center space-y-3">
                <CalendarDays className="w-9 h-9 mx-auto text-[#8E93AD]" />
                <p className="text-caption text-[#9AA0BD]">
                  Chưa có buổi học nào trong tuần. Bấm thêm môn học hoặc nạp lịch mẫu để xem thời khóa biểu.
                </p>
              </div>
            ) : (
              DAYS_OF_WEEK.map(dayDef => {
                const dayCourses = timetable
                  .filter(c => c.day === dayDef.id)
                  .sort((a, b) => a.startPeriod - b.startPeriod);
                const isToday = dayDef.id === todayDayId;

                return (
                  <div
                    key={dayDef.id}
                    className={`rounded-[8px] bg-[#161B33] border-[3px] p-3.5 space-y-2.5 min-w-0 shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] ${
                      isToday ? 'border-[#2DD4E6]' : 'border-[#070A15]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[#070A15]">
                      <div className="flex items-center gap-2 min-w-0">
                        <h3 className="font-bold font-heading text-body text-[#F3EFE6]">
                          {dayDef.label}
                        </h3>
                        {isToday && (
                          <span className="px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#2DD4E6] text-[#2DD4E6] text-[11px] font-bold">
                            HÔM NAY
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDay(dayDef.id);
                          setFormError(null);
                          setIsFormOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-[6px] bg-[#1F2650] border-2 border-[#070A15] text-caption text-[#E8C27A] font-bold min-h-[36px] shrink-0"
                      >
                        + Thêm
                      </button>
                    </div>

                    {dayCourses.length === 0 ? (
                      <p className="text-caption text-[#8E93AD] italic py-1">Trống lịch</p>
                    ) : (
                      <div className="space-y-2">
                        {dayCourses.map(course => {
                          const color = getCourseColor(course.code, course.name);
                          const startTime = PERIODS.find(p => p.period === course.startPeriod)?.time.split(' - ')[0] || '';
                          const endTime = PERIODS.find(p => p.period === course.endPeriod)?.time.split(' - ')[1] || '';

                          return (
                            <div
                              key={course.id}
                              className={`p-3 rounded-[8px] border-2 ${color.bg} ${color.border} space-y-2 min-w-0`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 space-y-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className={`text-[11px] font-bold font-num px-1.5 py-0.5 rounded-[4px] ${color.tag}`}>
                                      {course.code}
                                    </span>
                                    <span className="text-caption font-bold text-[#E8C27A]">
                                      Tiết <span className="font-num">{course.startPeriod}-{course.endPeriod}</span>
                                      {startTime && endTime ? ` · ${startTime}–${endTime}` : ''}
                                    </span>
                                  </div>
                                  <div className="font-bold text-body text-[#F3EFE6] font-heading leading-snug">
                                    {course.name}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setCourseToDelete(course)}
                                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#9AA0BD] hover:text-[#FF8C6B] rounded-[6px] hover:bg-[#070A15] shrink-0"
                                  aria-label={`Xóa môn ${course.name}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-[#9AA0BD] pt-1.5 border-t-2 border-[#070A15]">
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-[#2DD4E6] shrink-0" />
                                  <span>{course.room}</span>
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <User className="w-3.5 h-3.5 text-[#A99BFF] shrink-0" />
                                  <span>{course.lecturer}</span>
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop/Tablet Full Week 2D Grid (>= 768px) */}
          <div className="hidden md:block pixel-frame w-full max-w-full min-w-0 bg-[#161B33] overflow-hidden">
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse table-fixed min-w-[1120px]">
              <colgroup>
                <col style={{ width: '105px' }} />
                {DAYS_OF_WEEK.map(d => (
                  <col key={d.id} style={{ width: 'calc((100% - 105px) / 7)' }} />
                ))}
              </colgroup>

              {/* Header */}
              <thead>
                <tr className="bg-[#0A0E1B] border-b-2 border-[#070A15] text-caption text-[#F3EFE6] font-heading">
                  <th className="py-3 px-2 text-center w-[105px] min-w-[105px] max-w-[105px] shrink-0 border-r-2 border-[#070A15] font-bold text-[#9AA0BD]">
                    <div className="flex items-center justify-center gap-1 min-w-0 break-normal">
                      <Clock className="w-3.5 h-3.5 text-[#2DD4E6] shrink-0" />
                      <span className="min-w-0 break-normal">Tiết / Giờ</span>
                    </div>
                  </th>
                  {DAYS_OF_WEEK.map(d => {
                    const isToday = d.id === todayDayId;
                    return (
                      <th
                        key={d.id}
                        style={{ width: 'calc((100% - 105px) / 7)' }}
                        className={`py-3 px-2 text-center border-r-2 border-[#070A15] last:border-r-0 w-[calc((100%-105px)/7)] min-w-[110px] ${
                          isToday ? 'bg-[#1F2650] text-[#E8C27A]' : ''
                        }`}
                      >
                        <div className="font-black text-body min-w-0 break-normal">{d.label}</div>
                        {isToday && (
                          <span className="inline-block mt-0.5 px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#2DD4E6] text-[#2DD4E6] text-caption font-bold min-w-0 break-normal">
                            HÔM NAY
                          </span>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              {/* Body */}
              <tbody className="divide-y-2 divide-[#070A15] text-caption">
                {gridRows.map(row => {
                  const isLunchDivider = row.period === 7;

                  return (
                    <React.Fragment key={row.period}>
                      {isLunchDivider && (
                        <tr className="bg-[#0A0E1B] border-y-2 border-[#E8C27A]">
                          <td
                            colSpan={8}
                            className="py-2.5 px-4 text-center text-caption font-bold text-[#E8C27A] tracking-wider select-none"
                          >
                            <div className="flex items-center justify-center gap-2">
                              <Coffee className="w-4 h-4 text-[#E8C27A]" />
                              <span>🍱 KHOẢNG NGHỈ TRƯA (LUNCH BREAK • 12:10 - 12:50) • TIẾT 1-6 CA SÁNG / TIẾT 7-12 CA CHIỀU</span>
                            </div>
                          </td>
                        </tr>
                      )}

                      <tr className="hover:bg-[#1F2650]/60 transition-colors">
                        <td className="py-2 px-2 text-center bg-[#0A0E1B] border-r-2 border-[#070A15] text-[#F3EFE6] w-[105px] min-w-[105px] max-w-[105px] shrink-0">
                          <div className="font-bold text-caption text-[#2DD4E6]">
                            Tiết <span className="font-num">{row.period}</span>
                          </div>
                          <div className="text-caption text-[#9AA0BD] font-body mt-0.5 whitespace-normal">
                            {row.time}
                          </div>
                        </td>

                        {DAYS_OF_WEEK.map(d => {
                          const cell = row.cells[d.id];
                          const isToday = d.id === todayDayId;

                          if (cell.type === 'covered') {
                            return null;
                          }

                          if (cell.type === 'course' && cell.course) {
                            const course = cell.course;
                            const color = getCourseColor(course.code, course.name);
                            const rowSpan = cell.rowSpan || 1;

                            return (
                              <td
                                key={d.id}
                                rowSpan={rowSpan}
                                style={{ width: 'calc((100% - 105px) / 7)' }}
                                className={`p-1.5 sm:p-2 align-top border-r-2 border-[#070A15] last:border-r-0 w-[calc((100%-105px)/7)] min-w-[110px] max-w-0 overflow-hidden ${
                                  isToday ? 'bg-[#1F2650]/40' : ''
                                }`}
                              >
                                <div
                                  className={`rounded-[8px] p-2 sm:p-2.5 border-2 shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] flex flex-col justify-between h-full transition-transform hover:-translate-y-0.5 w-full overflow-hidden ${color.bg} ${color.border} ${color.text}`}
                                  style={{ minHeight: `${rowSpan * 58 - 10}px` }}
                                >
                                  <div className="w-full overflow-hidden">
                                    <div className="flex flex-wrap items-start justify-between gap-1">
                                      <span className={`text-[11px] font-bold font-num px-1.5 py-0.5 rounded-[4px] min-w-0 break-normal max-w-full ${color.tag}`}>
                                        {course.code}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setCourseToDelete(course)}
                                        className="text-[#9AA0BD] hover:text-[#FF8C6B] p-1 hover:bg-[#070A15] rounded-[4px] transition-colors shrink-0 cursor-pointer"
                                        title={`Xóa môn ${course.name}`}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <div className="font-bold text-caption sm:text-body text-[#F3EFE6] font-heading mt-1 leading-snug break-normal">
                                      {course.name}
                                    </div>
                                  </div>

                                  <div className="mt-2 pt-2 border-t-2 border-[#070A15] space-y-1 text-caption text-[#9AA0BD] w-full overflow-hidden">
                                    <div className="flex items-center gap-1 min-w-0 break-normal" title={`Phòng: ${course.room}`}>
                                      <MapPin className="w-3 h-3 text-[#2DD4E6] shrink-0" />
                                      <span className="min-w-0 break-normal">{course.room}</span>
                                    </div>
                                    <div className="flex items-center gap-1 min-w-0 break-normal" title={`GV: ${course.lecturer}`}>
                                      <User className="w-3 h-3 text-[#A99BFF] shrink-0" />
                                      <span className="min-w-0 break-normal">{course.lecturer}</span>
                                    </div>
                                    <div className="text-caption font-bold text-[#E8C27A] min-w-0 break-normal">
                                      Tiết <span className="font-num">{course.startPeriod}-{course.endPeriod}</span>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            );
                          }

                          return (
                            <td
                              key={d.id}
                              style={{ width: 'calc((100% - 105px) / 7)' }}
                              className={`p-1.5 sm:p-2 text-center border-r-2 border-[#070A15] last:border-r-0 w-[calc((100%-105px)/7)] min-w-[110px] max-w-0 overflow-hidden ${
                                isToday ? 'bg-[#1F2650]/30' : ''
                              }`}
                            >
                              <div className="h-10 rounded-[6px] border-2 border-dashed border-[#070A15] flex items-center justify-center text-[#8E93AD] hover:border-[#E8C27A] hover:text-[#F3EFE6] transition-colors group">
                                <span className="text-caption opacity-50 font-num group-hover:hidden">—</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDay(d.id);
                                    setStartPeriod(row.period);
                                    const nextCourse = timetable
                                      .filter(c => c.day === d.id && c.startPeriod > row.period)
                                      .sort((a, b) => a.startPeriod - b.startPeriod)[0];
                                    const safeEnd = nextCourse
                                      ? Math.min(row.period + 1, nextCourse.startPeriod - 1)
                                      : Math.min(12, row.period + 1);
                                    setEndPeriod(Math.max(row.period, safeEnd));
                                    setFormError(null);
                                    setIsFormOpen(true);
                                  }}
                                  className="hidden group-hover:flex items-center justify-center w-full h-full text-[#E8C27A] font-bold text-caption cursor-pointer"
                                  title={`Thêm môn vào ${d.label}, Tiết ${row.period}`}
                                >
                                  + Thêm
                                </button>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        </>
      ) : (
        /* Mobile-friendly Single Day View */
        <div className="space-y-4 w-full min-w-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15]">
            <div className="min-w-0">
              <span className="text-caption font-bold text-[#2DD4E6] uppercase">LỊCH THEO NGÀY</span>
              <h3 className="text-lg font-bold font-heading text-[#F3EFE6]">
                {DAYS_OF_WEEK.find(d => d.id === selectedDayView)?.label}
              </h3>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setDay(selectedDayView);
                setIsFormOpen(true);
              }}
            >
              + Thêm môn ngày này
            </Button>
          </div>

          <div className="space-y-2 w-full min-w-0">
            {PERIODS.map(pDef => {
              const coursesThisPeriod = timetable.filter(
                c => c.day === selectedDayView && pDef.period >= c.startPeriod && pDef.period <= c.endPeriod
              );
              const isStart = timetable.find(
                c => c.day === selectedDayView && c.startPeriod === pDef.period
              );
              const isLunch = pDef.period === 7;

              return (
                <React.Fragment key={pDef.period}>
                  {isLunch && (
                    <div className="py-2 px-3 rounded-[6px] bg-[#070A15] border-2 border-[#E8C27A] text-[#E8C27A] font-bold text-caption text-center flex items-center justify-center gap-2">
                      <Coffee className="w-4 h-4 text-[#E8C27A] shrink-0" />
                      <span>🍱 GIỜ NGHỈ TRƯA (12:10 - 12:50)</span>
                    </div>
                  )}

                  <div className="p-3 rounded-[8px] bg-[#161B33] border-2 border-[#070A15] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-caption min-w-0">
                    <div className="flex sm:block items-center justify-between sm:w-24 shrink-0">
                      <div className="font-bold text-[#2DD4E6]">Tiết <span className="font-num">{pDef.period}</span></div>
                      <div className="text-caption text-[#9AA0BD] font-body">{pDef.time}</div>
                    </div>

                    <div className="flex-1 min-w-0">
                      {isStart ? (
                        <div
                          className={`p-3 rounded-[8px] border-2 flex items-start justify-between gap-2 min-w-0 ${
                            getCourseColor(isStart.code, isStart.name).bg
                          } ${getCourseColor(isStart.code, isStart.name).border}`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-num text-[11px] font-bold text-[#2DD4E6] bg-[#070A15] px-1.5 py-0.5 rounded-[4px]">
                                {isStart.code}
                              </span>
                              <strong className="text-[#F3EFE6] text-body font-heading">{isStart.name}</strong>
                            </div>
                            <div className="text-caption text-[#9AA0BD] mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                              <span>📍 {isStart.room}</span>
                              <span>👤 {isStart.lecturer}</span>
                              <span className="text-[#E8C27A] font-bold">
                                Tiết <span className="font-num">{isStart.startPeriod}-{isStart.endPeriod}</span>
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCourseToDelete(isStart)}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#9AA0BD] hover:text-[#FF8C6B] rounded-[6px] hover:bg-[#070A15] shrink-0"
                            aria-label={`Xóa môn ${isStart.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : coursesThisPeriod.length > 0 ? (
                        <div className="text-[#9AA0BD] text-caption italic">
                          (Tiếp tục môn {coursesThisPeriod[0].name})
                        </div>
                      ) : (
                        <span className="text-[#8E93AD] italic">Trống</span>
                      )}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* Course List & Stats */}
      <Card variant="surface" category="University & AI" className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b-2 border-[#070A15]">
          <div>
            <h3 className="font-bold font-heading text-base text-[#F3EFE6] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2DD4E6]" />
              <span>Danh Sách Tất Cả Môn Học &amp; Buổi Học (<span className="font-num">{timetable.length}</span>)</span>
            </h3>
            <p className="text-caption text-[#9AA0BD] mt-0.5">
              Hỗ trợ cùng một môn học có nhiều buổi khác nhau trong tuần (Multi-slots).
            </p>
          </div>
        </div>

        {timetable.length === 0 ? (
          <div className="text-center py-8 text-[#9AA0BD] space-y-3">
            <CalendarDays className="w-10 h-10 mx-auto text-[#8E93AD]" />
            <p className="text-caption italic">
              Thời khóa biểu hiện đang trống. Hãy bấm "Thêm Môn Học" hoặc "Nạp Lịch Mẫu Demo" để bắt đầu!
            </p>
            <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)}>
              + Thêm Môn Học Đầu Tiên
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {timetable.map(course => {
              const dayLabel = DAYS_OF_WEEK.find(d => d.id === course.day)?.label;
              const color = getCourseColor(course.code, course.name);

              return (
                <div
                  key={course.id}
                  className={`p-3.5 rounded-[8px] border-2 flex flex-col justify-between gap-3 ${color.bg} ${color.border}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className={`font-num text-[11px] font-bold px-2 py-0.5 rounded-[4px] ${color.tag}`}>
                        {course.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCourseToDelete(course)}
                        className="text-[#9AA0BD] hover:text-[#FF8C6B] p-1 hover:bg-[#070A15] rounded-[4px] transition-colors cursor-pointer"
                        title={`Xóa buổi học ${course.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="font-bold font-heading text-body text-[#F3EFE6] mt-2">
                      {course.name}
                    </h4>
                  </div>

                  <div className="pt-2 border-t-2 border-[#070A15] space-y-1 text-caption text-[#9AA0BD]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#E8C27A]">{dayLabel}</span>
                      <span className="text-[#F3EFE6] font-semibold">
                        Tiết <span className="font-num">{course.startPeriod}-{course.endPeriod}</span> ({course.endPeriod - course.startPeriod + 1} tiết)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#9AA0BD]">
                      <MapPin className="w-3 h-3 text-[#2DD4E6] shrink-0" />
                      <span>{course.room}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#9AA0BD]">
                      <User className="w-3 h-3 text-[#A99BFF] shrink-0" />
                      <span>{course.lecturer}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Delete Course Confirmation Modal */}
      <Modal
        isOpen={Boolean(courseToDelete)}
        onClose={() => setCourseToDelete(null)}
        title="Xác Nhận Xóa Buổi Học"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-body text-[#F3EFE6] leading-relaxed">
            Bạn có chắc muốn xóa buổi học môn{' '}
            <strong className="text-[#2DD4E6]">{courseToDelete?.name}</strong> (
            {courseToDelete?.code}) khỏi thời khóa biểu?
          </p>

          <div className="p-3 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] text-caption text-[#9AA0BD] space-y-1.5">
            <div>
              <span>Thời gian: </span>
              <strong className="text-[#E8C27A]">
                {DAYS_OF_WEEK.find(d => d.id === courseToDelete?.day)?.label}, Tiết{' '}
                {courseToDelete?.startPeriod} - {courseToDelete?.endPeriod}
              </strong>
            </div>
            <div>
              <span>Phòng học: </span>
              <strong className="text-[#F3EFE6]">{courseToDelete?.room}</strong>
            </div>
            <div className="text-caption text-[#FF8C6B]">
              * Dữ liệu buổi học này sẽ được xóa ngay lập tức khỏi bộ nhớ và bảng thời khóa biểu.
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t-2 border-[#070A15]">
            <Button variant="secondary" size="sm" onClick={() => setCourseToDelete(null)}>
              Hủy
            </Button>
            <Button variant="danger" size="sm" onClick={confirmDeleteCourse}>
              Xác Nhận Xóa
            </Button>
          </div>
        </div>
      </Modal>

      {/* Clear All Confirmation Modal */}
      <Modal
        isOpen={isClearAllOpen}
        onClose={() => setIsClearAllOpen(false)}
        title="Xác Nhận Xóa Toàn Bộ Thời Khóa Biểu"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-body text-[#F3EFE6]">
            Bạn có chắc chắn muốn xóa toàn bộ{' '}
            <strong className="text-[#FF8C6B]">{timetable.length} môn học</strong> khỏi thời khóa
            biểu?
          </p>
          <p className="text-caption text-[#9AA0BD]">
            Thao tác này sẽ làm trống toàn bộ bảng thời khóa biểu và xóa dữ liệu đã lưu.
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t-2 border-[#070A15]">
            <Button variant="secondary" size="sm" onClick={() => setIsClearAllOpen(false)}>
              Hủy Bỏ
            </Button>
            <Button variant="danger" size="sm" onClick={handleClearAll}>
              Xác Nhận Xóa Hết
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

