import { TaskWorkflowControls } from './TaskWorkflowControls.js';
import { getDateKey } from '../../domain/dates.js';
import React, { useState, useMemo, useCallback } from 'react';
import { useGame } from '../../store/GameContext.js';
import {
  Assignment,
  sortAssignmentsByDeadline,
  formatDeadlineDisplay,
  SAMPLE_ASSIGNMENTS,
} from '../../domain/assignments.js';
import { Card } from '../ui/Card.js';
import { Button } from '../ui/Button.js';
import { Modal } from '../ui/Modal.js';
import {
  ClipboardList,
  Plus,
  Search,
  Calendar,
  Clock,
  BookOpen,
  CheckCircle2,
  Circle,
  Edit2,
  Trash2,
  AlertTriangle,
  Sparkles,
  Filter,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  CalendarDays,
  Flame,
} from 'lucide-react';

/**
 * Tách biệt mã môn học (ví dụ CS101, MATH201) và tên môn học để hiển thị chuẩn xác, không bị tràn trên mobile/tablet
 */
export function parseSubjectInfo(rawSubject: string): { name: string; code: string | null } {
  if (!rawSubject) return { name: 'Chung', code: null };
  const trimmed = rawSubject.trim();
  const match = trimmed.match(/^(.*?)(?:\s*\(([^)]+)\))$/);
  if (match && match[1]?.trim()) {
    return {
      name: match[1].trim(),
      code: match[2]?.trim() || null,
    };
  }
  return { name: trimmed, code: null };
}

interface AssignmentManagerProps {
  onGoToTimetable?: () => void;
  compact?: boolean;
  createOnly?: boolean;
}

export const AssignmentManager: React.FC<AssignmentManagerProps> = ({
  onGoToTimetable,
  compact = false,
  createOnly = false,
}) => {
  const { state, dispatch, now } = useGame();
  const assignments = useMemo(
    () => sortAssignmentsByDeadline(state.assignments || []),
    [state.assignments]
  );
  const timetableCourses = state.timetable || [];

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'due_soon' | 'completed'>('all');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');

  // Modal states for Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formDeadline, setFormDeadline] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCompleted, setFormCompleted] = useState(false);
  const [formIsUrgent, setFormIsUrgent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete confirmation modal state
  const [assignmentToDelete, setAssignmentToDelete] = useState<Assignment | null>(null);

  // Expanded card IDs for seeing full description on mobile/compact
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Unique subjects from assignments and timetable for quick dropdown
  const availableSubjects = useMemo(() => {
    const set = new Set<string>();
    timetableCourses.forEach(c => set.add(`${c.name} (${c.code})`));
    assignments.forEach(a => {
      if (a.subject) set.add(a.subject);
    });
    return Array.from(set);
  }, [timetableCourses, assignments]);

  // Stable modal close
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setFormError(null);
  }, []);

  // Open modal for new assignment
  const handleOpenCreateModal = useCallback((presetSubject?: string) => {
    setEditingAssignment(null);
    setFormTitle('');
    setFormSubject(presetSubject || '');
    // Default deadline: tomorrow at 23:59
    const defaultDate = new Date(Date.now() + (createOnly ? 0 : 24 * 60 * 60 * 1000));
    const dateStr = getDateKey(defaultDate);
    setFormDeadline(`${dateStr}T23:59`);
    setFormDescription('');
    setFormCompleted(false);
    setFormIsUrgent(false);
    setFormError(null);
    setIsModalOpen(true);
  }, [createOnly]);

  // Open modal for editing
  const handleOpenEditModal = useCallback((assignment: Assignment) => {
    setEditingAssignment(assignment);
    setFormTitle(assignment.title || '');
    setFormSubject(assignment.subject || '');
    setFormDeadline(assignment.deadline || '');
    setFormDescription(assignment.description || '');
    setFormCompleted(Boolean(assignment.completed));
    setFormIsUrgent(Boolean(assignment.isUrgent || assignment.priority === 'high'));
    setFormError(null);
    setIsModalOpen(true);
  }, []);

  // Save (Create or Update)
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = formTitle.trim();
    if (!cleanTitle) {
      setFormError('Vui lòng nhập tên bài tập.');
      return;
    }

    const cleanSubject = formSubject.trim() || (createOnly ? 'Cá nhân' : 'Chung');
    const cleanDeadline =
      formDeadline.trim() ||
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16);

    try {
      if (editingAssignment) {
        dispatch({
          type: 'UPDATE_ASSIGNMENT',
          payload: {
            assignment: {
              ...editingAssignment,
              title: cleanTitle,
              subject: cleanSubject,
              deadline: cleanDeadline,
              description: formDescription.trim(),
              completed: formCompleted,
              isUrgent: formIsUrgent,
              priority: formIsUrgent ? 'high' : 'medium',
            },
          },
        });
      } else {
        dispatch({
          type: 'ADD_ASSIGNMENT',
          payload: {
            assignment: {
              title: cleanTitle,
              subject: cleanSubject,
              deadline: cleanDeadline,
              description: formDescription.trim(),
              completed: formCompleted,
              updatedAt: formCompleted ? new Date().toISOString() : undefined,
              isUrgent: formIsUrgent,
              priority: formIsUrgent ? 'high' : 'medium',
            },
          },
        });
      }

      setIsModalOpen(false);
      setFormError(null);
    } catch (err: any) {
      console.error('Lỗi khi lưu bài tập:', err);
      setFormError('Có lỗi xảy ra khi lưu bài tập. Vui lòng thử lại.');
    }
  };

  // Toggle completion
  const handleToggle = (id: string) => {
    dispatch({ type: 'TOGGLE_ASSIGNMENT', payload: { id } });
  };

  // Delete
  const handleConfirmDelete = () => {
    if (!assignmentToDelete) return;
    dispatch({ type: 'DELETE_ASSIGNMENT', payload: { id: assignmentToDelete.id } });
    setAssignmentToDelete(null);
  };

  // Load sample assignments if empty
  const handleLoadSamples = () => {
    dispatch({ type: 'SET_ASSIGNMENTS', payload: { assignments: SAMPLE_ASSIGNMENTS } });
  };

  // Filtered & Sorted assignments
  const filteredAssignments = useMemo(() => {
    const list = assignments.filter(item => {
      // Query search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchSubject = item.subject.toLowerCase().includes(q);
        const matchDesc = item.description?.toLowerCase().includes(q);
        if (!matchTitle && !matchSubject && !matchDesc) return false;
      }

      // Subject filter
      if (selectedSubjectFilter !== 'all' && item.subject !== selectedSubjectFilter) {
        return false;
      }

      // Status filter
      if (statusFilter === 'completed') {
        return item.completed;
      }
      if (statusFilter === 'pending') {
        return !item.completed;
      }
      if (statusFilter === 'due_soon') {
        if (item.completed) return false;
        if (item.isUrgent || item.priority === 'high') return true;
        const dInfo = formatDeadlineDisplay(item.deadline, now);
        return dInfo.status === 'today' || dInfo.status === 'soon' || dInfo.status === 'overdue';
      }

      return true;
    });

    // Sort: Incomplete Urgent first, then Incomplete by deadline, then Completed
    return [...list].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      const aUrgent = Boolean(a.isUrgent || a.priority === 'high');
      const bUrgent = Boolean(b.isUrgent || b.priority === 'high');
      if (aUrgent !== bUrgent) {
        return aUrgent ? -1 : 1;
      }
      const timeA = a.deadline ? new Date(a.deadline).getTime() : Infinity;
      const timeB = b.deadline ? new Date(b.deadline).getTime() : Infinity;
      return timeA - timeB;
    });
  }, [assignments, searchQuery, statusFilter, selectedSubjectFilter, now]);

  // Statistics
  const totalCount = assignments.length;
  const completedCount = assignments.filter(a => a.completed).length;
  const pendingCount = totalCount - completedCount;
  const urgentCount = assignments.filter(a => {
    if (a.completed) return false;
    if (a.isUrgent || a.priority === 'high') return true;
    const dInfo = formatDeadlineDisplay(a.deadline, now);
    return dInfo.status === 'today' || dInfo.status === 'soon' || dInfo.status === 'overdue';
  }).length;

  return (
    <>
      {createOnly ? (
        <Button variant="primary" fullWidth className="add-personal-task" icon={<Plus className="w-4 h-4" />} onClick={() => handleOpenCreateModal()}>Thêm nhiệm vụ mới</Button>
      ) : <Card
      variant="surface"
      category="University & AI"
      className="p-4 sm:p-6 space-y-5 overflow-hidden min-w-0 max-w-full"
    >
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b-2 border-[#070A15]">
        <div className="min-w-0 max-w-full">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-[4px] bg-[#070A15] text-[#2DD4E6] border-2 border-[#2DD4E6] text-caption font-bold font-body tracking-wider flex items-center gap-1.5">
              <ClipboardList className="w-3.5 h-3.5 text-[#2DD4E6]" />
              <span>MODULE QUẢN LÝ BÀI TẬP</span>
            </span>
            <span className="text-caption text-[#9AA0BD] font-medium">
              Sắp xếp theo hạn chót (Deadline từ sớm đến muộn)
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black font-heading text-[#F3EFE6] mt-1 flex items-center gap-2">
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-[#2DD4E6] shrink-0" />
            <span>Nhiệm Vụ Học Tập &amp; Deadline Đại Học</span>
          </h2>
          <p className="text-caption sm:text-body text-[#9AA0BD] mt-0.5 leading-relaxed">
            Theo dõi, thêm mới, chỉnh sửa và hoàn thành từng bài tập môn học. Dữ liệu tự động lưu trữ an toàn vào máy của bạn.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleOpenCreateModal()}
            className="flex items-center gap-1.5 text-caption sm:text-body"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Bài Tập Mới</span>
          </Button>

          {onGoToTimetable && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onGoToTimetable}
              className="flex items-center gap-1.5 text-caption"
            >
              <CalendarDays className="w-3.5 h-3.5 text-[#2DD4E6]" />
              <span>Xem Thời Khóa Biểu</span>
            </Button>
          )}

          {totalCount === 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLoadSamples}
              className="flex items-center gap-1.5 text-caption text-[#E8C27A] border-[#E8C27A]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E8C27A]" />
              <span>Nạp Bài Mẫu</span>
            </Button>
          )}
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="p-3 sm:p-3.5 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] flex items-center justify-between">
          <div>
            <div className="text-caption text-[#9AA0BD] font-bold">TỔNG BÀI TẬP</div>
            <div className="text-lg sm:text-xl font-bold font-num text-[#F3EFE6] mt-1">{totalCount}</div>
          </div>
          <BookOpen className="w-6 h-6 text-[#2DD4E6]" />
        </div>

        <div className="p-3 sm:p-3.5 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] flex items-center justify-between">
          <div>
            <div className="text-caption text-[#9AA0BD] font-bold">CHƯA LÀM</div>
            <div className="text-lg sm:text-xl font-bold font-num text-[#E8C27A] mt-1">{pendingCount}</div>
          </div>
          <Clock className="w-6 h-6 text-[#E8C27A]" />
        </div>

        <div className="p-3 sm:p-3.5 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] flex items-center justify-between">
          <div>
            <div className="text-caption text-[#9AA0BD] font-bold">GẤP / HÔM NAY</div>
            <div className="text-lg sm:text-xl font-bold font-num text-[#FF8C6B] mt-1">{urgentCount}</div>
          </div>
          <Flame className="w-6 h-6 text-[#FF8C6B]" />
        </div>

        <div className="p-3 sm:p-3.5 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] flex items-center justify-between">
          <div>
            <div className="text-caption text-[#9AA0BD] font-bold">ĐÃ HOÀN THÀNH</div>
            <div className="text-lg sm:text-xl font-bold font-num text-[#34D3A0] mt-1">{completedCount}</div>
          </div>
          <CheckCircle2 className="w-6 h-6 text-[#34D3A0]" />
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 pt-1">
        {/* Search input */}
        <div className="relative min-w-0">
          <Search className="w-4 h-4 text-[#9AA0BD] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên bài tập, môn học, mã môn..."
            className="w-full min-h-[44px] pl-9 pr-3.5 py-2 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] transition-colors"
          />
        </div>

        {/* Filter buttons & Subject dropdown */}
        <div className="grid grid-cols-1 gap-3">
          {/* Status filter tabs */}
          <div className="assignment-tabs grid grid-cols-2 min-[420px]:grid-cols-4 gap-1.5 bg-[#0A0E1B] p-1.5 rounded-[8px] border-2 border-[#070A15] min-w-0">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-[6px] border-2 text-caption font-bold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                  : 'bg-[#161B33] text-[#F3EFE6] border-[#070A15] hover:bg-[#1F2650]'
              }`}
            >
              Tất cả ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-[6px] border-2 text-caption font-bold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'pending'
                  ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                  : 'bg-[#161B33] text-[#F3EFE6] border-[#070A15] hover:bg-[#1F2650]'
              }`}
            >
              Chưa làm ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('due_soon')}
              className={`px-3 py-1.5 rounded-[6px] border-2 text-caption font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                statusFilter === 'due_soon'
                  ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                  : 'bg-[#161B33] text-[#FF8C6B] border-[#070A15] hover:bg-[#1F2650]'
              }`}
            >
              <Flame className="w-3 h-3" />
              <span>Gấp ({urgentCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('completed')}
              className={`px-3 py-1.5 rounded-[6px] border-2 text-caption font-bold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'completed'
                  ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                  : 'bg-[#161B33] text-[#F3EFE6] border-[#070A15] hover:bg-[#1F2650]'
              }`}
            >
              Đã xong ({completedCount})
            </button>
          </div>

          {/* Subject dropdown */}
          {availableSubjects.length > 0 && (
            <select
              value={selectedSubjectFilter}
              onChange={e => setSelectedSubjectFilter(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption text-[#F3EFE6] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] cursor-pointer max-w-full min-w-0 break-normal"
            >
              <option value="all">Tất cả môn học</option>
              {availableSubjects.map(subj => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Assignment List */}
      <div className="space-y-3 pt-1 min-w-0 max-w-full overflow-x-hidden">
        {filteredAssignments.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-[8px] bg-[#1F2650] border-2 border-dashed border-[#8E93AD] space-y-3">
            <ClipboardList className="w-10 h-10 mx-auto text-[#8E93AD]" />
            <div className="space-y-1">
              <h4 className="font-bold text-[#F3EFE6] text-body">
                {searchQuery || statusFilter !== 'all' || selectedSubjectFilter !== 'all'
                  ? 'Không tìm thấy bài tập nào khớp với bộ lọc'
                  : 'Chưa có bài tập nào trong danh sách'}
              </h4>
              <p className="text-caption text-[#9AA0BD] max-w-sm mx-auto">
                {searchQuery || statusFilter !== 'all' || selectedSubjectFilter !== 'all'
                  ? 'Hãy thử xóa từ khóa tìm kiếm hoặc đổi tab bộ lọc để xem các bài tập khác.'
                  : 'Bấm "Thêm Bài Tập Mới" hoặc "Nạp Bài Mẫu" để bắt đầu theo dõi các deadline môn học của bạn!'}
              </p>
            </div>
            {totalCount === 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <Button variant="primary" size="sm" onClick={() => handleOpenCreateModal()}>
                  + Thêm Bài Tập Đầu Tiên
                </Button>
                <Button variant="secondary" size="sm" onClick={handleLoadSamples}>
                  Nạp Bài Tập Mẫu
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 min-w-0 max-w-full">
            {filteredAssignments.map((assignment, index) => {
              const deadlineInfo = formatDeadlineDisplay(assignment.deadline, now);
              const isExpanded = Boolean(expandedIds[assignment.id]);
              const isUrgent = Boolean(assignment.isUrgent || assignment.priority === 'high');
              const { name: subjectName, code: subjectCode } = parseSubjectInfo(assignment.subject);

              // Status badge styling
              let badgeColor = 'bg-[#070A15] text-[#2DD4E6] border-[#2DD4E6]';
              if (assignment.completed) {
                badgeColor = 'bg-[#070A15] text-[#34D3A0] border-[#34D3A0]';
              } else if (deadlineInfo.status === 'overdue' || deadlineInfo.status === 'today') {
                badgeColor = 'bg-[#070A15] text-[#FF8C6B] border-[#FF8C6B]';
              } else if (deadlineInfo.status === 'soon') {
                badgeColor = 'bg-[#070A15] text-[#E8C27A] border-[#E8C27A]';
              }

              return (
                <div
                  key={assignment.id}
                  className={`assignment-task-card p-3.5 sm:p-4 rounded-[8px] border-[3px] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] transition-transform duration-150 flex flex-col gap-2.5 min-w-0 max-w-full overflow-hidden ${
                    assignment.completed
                      ? 'bg-[#161B33] border-[#8E93AD] opacity-80'
                      : isUrgent || deadlineInfo.status === 'overdue'
                      ? 'bg-[#1F2650] border-[#FF8C6B] hover:-translate-y-0.5'
                      : deadlineInfo.status === 'today'
                      ? 'bg-[#1F2650] border-[#E8C27A] hover:-translate-y-0.5'
                      : 'bg-[#1F2650] border-[#070A15] hover:border-[#2DD4E6] hover:-translate-y-0.5'
                  }`}
                >
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-2 min-w-0 max-w-full">
                    <div className="flex items-start gap-2.5 sm:gap-3 flex-1 min-w-0">
                      <span className="task-state-icon shrink-0" aria-hidden="true">
                        {assignment.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-[#34D3A0]" />
                        ) : (
                          <Clock className="w-5 h-5 text-[#E8C27A]" />
                        )}
                      </span>
                      {/* Badges Flow */}
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
                        {subjectCode && (
                          <span
                            title={subjectCode}
                            className="assignment-code-badge font-num text-[11px] font-bold px-2 py-0.5 rounded-[4px] bg-[#070A15] text-[#2DD4E6] border-2 border-[#2DD4E6] shrink-0"
                          >
                            {subjectCode}
                          </span>
                        )}
                        <span
                          title={subjectName}
                          className="assignment-subject-badge text-caption font-bold px-2.5 py-0.5 rounded-[4px] bg-[#070A15] text-[#F3EFE6] border-2 border-[#070A15] leading-normal max-w-full"
                        >
                          {subjectName}
                        </span>
                        {isUrgent && (
                          <span className="px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#FF8C6B] text-[#FF8C6B] text-caption font-bold inline-flex items-center gap-1 shrink-0">
                            <Flame className="w-3 h-3 text-[#FF8C6B] fill-[#FF8C6B] shrink-0" />
                            <span>GẤP</span>
                          </span>
                        )}
                        <span className="text-caption font-num text-[#9AA0BD] shrink-0">
                          #{index + 1}
                        </span>
                      </div>
                    </div>

                    {/* Action buttons: Edit, Delete */}
                    <div className="flex items-center gap-1.5 shrink-0 ml-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(assignment)}
                        className="p-2 rounded-[6px] bg-[#161B33] hover:bg-[#0A0E1B] text-[#9AA0BD] hover:text-[#E8C27A] border-2 border-[#070A15] transition-colors cursor-pointer"
                        title="Sửa bài tập"
                        aria-label="Sửa bài tập"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setAssignmentToDelete(assignment)}
                        className="p-2 rounded-[6px] bg-[#161B33] hover:bg-[#0A0E1B] text-[#9AA0BD] hover:text-[#FF8C6B] border-2 border-[#070A15] transition-colors cursor-pointer"
                        title="Xóa bài tập"
                        aria-label="Xóa bài tập"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Assignment Title */}
                  <div className="pl-[38px] sm:pl-10 min-w-0 max-w-full">
                    <h3
                      title={assignment.title}
                      className={`font-bold font-heading text-body sm:text-base text-[#F3EFE6] leading-snug min-w-0 max-w-full line-clamp-2 [overflow-wrap:anywhere] ${
                        assignment.completed ? 'line-through text-[#9AA0BD]' : ''
                      }`}
                    >
                      {assignment.title}
                    </h3>
                  </div>

                  {/* Meta Bar */}
                  <div className="pl-[38px] sm:pl-10 flex flex-wrap items-center justify-between gap-2 pt-2 border-t-2 border-[#070A15] min-w-0 max-w-full">
                    <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                      <div className={`px-2.5 py-1 rounded-[4px] border-2 text-caption font-bold flex items-center gap-1.5 max-w-full ${badgeColor}`}>
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-body font-bold">{deadlineInfo.relative}</span>
                      </div>

                      <div className="text-caption text-[#9AA0BD] flex items-center gap-1.5 bg-[#161B33] px-2.5 py-1 rounded-[4px] border-2 border-[#070A15] font-body max-w-full">
                        <Calendar className="w-3.5 h-3.5 text-[#2DD4E6] shrink-0" />
                        <span>Hạn nộp: <strong className="text-[#F3EFE6] font-bold">{deadlineInfo.formatted}</strong></span>
                      </div>
                    </div>

                    {assignment.description && assignment.description.length > 70 && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(assignment.id)}
                        className="text-caption text-[#E8C27A] hover:underline font-bold inline-flex items-center gap-0.5 cursor-pointer ml-auto"
                      >
                        <span>{isExpanded ? 'Thu gọn' : 'Xem mô tả'}</span>
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    )}
                  </div>

                  {/* Description Preview / Content */}
                  {assignment.description && (
                    <div className="pl-[38px] sm:pl-10 min-w-0 max-w-full">
                      <p
                        className={`text-caption text-[#9AA0BD] leading-relaxed bg-[#161B33] p-2.5 rounded-[6px] border-2 border-[#070A15] min-w-0 max-w-full [overflow-wrap:anywhere] ${
                          isExpanded ? '' : 'line-clamp-2'
                        }`}
                      >
                        {assignment.description}
                      </p>
                    </div>
                  )}
                  <TaskWorkflowControls title={assignment.title} completed={assignment.completed} active={state.activeTasks[assignment.id]} onStart={() => dispatch({type:'START_TASK',payload:{questId:assignment.id}})} onComplete={() => dispatch({type:'COMPLETE_ASSIGNMENT',payload:{id:assignment.id}})} onReopen={() => dispatch({type:'TOGGLE_ASSIGNMENT',payload:{id:assignment.id}})} />
                </div>
              );
            })}
          </div>
        )}
      </div>

    </Card>}

      {/* Add / Edit Assignment Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingAssignment ? 'Chỉnh sửa nhiệm vụ' : createOnly ? 'Thêm nhiệm vụ mới' : 'Thêm Bài Tập Mới'}
        maxWidth="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div className="space-y-3.5">
            {/* Tên bài tập */}
            <div className="space-y-1.5">
              <label className="text-caption font-bold text-[#F3EFE6]">
                {createOnly ? 'Tên nhiệm vụ' : 'Tên bài tập'} <span className="text-[#FF8C6B]">*</span>
              </label>
              <input
                type="text"
                value={formTitle}
                onChange={e => setFormTitle(e.target.value)}
                placeholder={createOnly ? "Bạn muốn hoàn thành việc gì?" : "Tên bài tập..."}
                maxLength={100}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] transition-colors"
              />
            </div>

            {/* Môn học */}
            <div className="space-y-1.5">
              <label className="text-caption font-bold text-[#F3EFE6]">
                {createOnly ? 'Nhóm công việc (tùy chọn)' : 'Môn học'} <span className="text-[#FF8C6B]">{!createOnly && '*'}</span>
              </label>
              <div className="space-y-1.5">
                <input
                  type="text"
                  value={formSubject}
                  onChange={e => setFormSubject(e.target.value)}
                  placeholder={createOnly ? "Cá nhân, học tập, sức khỏe..." : "Môn học..."}
                  maxLength={60}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] transition-colors"
                />

                {/* Quick suggestions from timetable */}
                {availableSubjects.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {availableSubjects.slice(0, 4).map(subj => (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => setFormSubject(subj)}
                        className={`text-caption font-body font-bold px-2.5 py-1 rounded-[6px] border-2 transition-colors cursor-pointer max-w-[220px] min-w-0 break-normal ${
                          formSubject === subj
                            ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                            : 'bg-[#1F2650] text-[#F3EFE6] border-[#070A15] hover:border-[#E8C27A]'
                        }`}
                        title={subj}
                      >
                        {subj}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Thời gian / Deadline */}
            <div className="space-y-1.5">
              <label className="text-caption font-bold text-[#F3EFE6]">
                Hạn chót (Deadline) <span className="text-[#FF8C6B]">*</span>
              </label>
              <input
                type="datetime-local"
                value={formDeadline}
                onChange={e => setFormDeadline(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] transition-colors cursor-pointer"
              />
            </div>

            {/* Mô tả bài tập */}
            <div className="space-y-1.5">
              <label className="text-caption font-bold text-[#F3EFE6]">
                Mô tả bài tập
              </label>
              <textarea
                value={formDescription}
                onChange={e => setFormDescription(e.target.value)}
                placeholder="Ghi chú thêm về yêu cầu nộp bài (tùy chọn)..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] text-caption sm:text-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] resize-none transition-colors"
              />
            </div>

            {/* Tuỳ chọn Gấp */}
            <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formIsUrgent}
                onChange={e => setFormIsUrgent(e.target.checked)}
                className="w-4 h-4 rounded-[4px] accent-[#FF8C6B] bg-[#161B33] border-2 border-[#070A15] cursor-pointer"
              />
              <span className="text-caption text-[#FF8C6B] font-bold flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#FF8C6B]" />
                <span>Quan trọng / Gấp</span>
              </span>
            </label>

            <p className="text-caption text-[#9AA0BD] leading-relaxed">Chỉ ghi nhận hoàn thành sau khi bạn bắt đầu nhiệm vụ và bấm Hoàn thành.</p>
          </div>

          {formError && (
            <div className="p-3 rounded-[6px] bg-[#070A15] border-2 border-[#FF8C6B] text-[#FF8C6B] text-caption flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t-2 border-[#070A15]">
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={() => setIsModalOpen(false)}
            >
              Hủy
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {editingAssignment ? 'Lưu Thay Đổi' : createOnly ? 'Thêm nhiệm vụ' : 'Thêm Bài Tập'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(assignmentToDelete)}
        onClose={() => setAssignmentToDelete(null)}
        title="Xác Nhận Xóa Bài Tập"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-body text-[#F3EFE6] leading-relaxed">
            Bạn có chắc chắn muốn xóa bài tập{' '}
            <strong className="text-[#FF8C6B]">{assignmentToDelete?.title}</strong> khỏi danh sách?
          </p>

          <div className="p-3 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] text-caption text-[#9AA0BD] space-y-1">
            <div>
              Môn học: <strong className="text-[#2DD4E6]">{assignmentToDelete?.subject}</strong>
            </div>
            <div>
              Hạn chót: <strong className="text-[#E8C27A]">{assignmentToDelete?.deadline}</strong>
            </div>
            <div className="text-caption text-[#FF8C6B] pt-1">
              * Dữ liệu bài tập sẽ được xóa vĩnh viễn khỏi thiết bị của bạn.
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t-2 border-[#070A15]">
            <Button variant="secondary" size="sm" onClick={() => setAssignmentToDelete(null)}>
              Hủy
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmDelete}>
              Xác Nhận Xóa
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

