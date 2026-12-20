import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Cpu, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { studentService, StudentAssignment } from '@/services/studentService';
import { Submission } from '@/types';
import { formatDate } from '@/lib/utils';

export const StudentSubmissionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    studentService.getSubmissions().then((list) => {
      if (!isActive) return;
      setSubmissions(list);
      setSubmission(list.find((s) => s.id === id) || null);
    }).catch((loadError: unknown) => {
      if (isActive) setError(loadError instanceof Error ? loadError.message : 'Unable to load this submission.');
    });
    return () => {
      isActive = false;
    };
  }, [id]);

  const problemSubmissions = useMemo(() => {
    const latestByQuestion = new Map<string, Submission>();
    submissions.forEach((item) => {
      if (!latestByQuestion.has(item.questionId)) {
        latestByQuestion.set(item.questionId, item);
      }
    });
    return Array.from(latestByQuestion.values());
  }, [submissions]);
  const problemIndex = problemSubmissions.findIndex((item) => item.questionId === submission?.questionId);

  const navigateToProblem = (index: number) => {
    const target = problemSubmissions[index];
    if (target) navigate(`/student/submissions/${target.id}`);
  };

  if (error) return <div role="alert" className="p-8 text-center text-red-600 dark:text-red-400">{error}</div>;
  if (!submission) return <div className="p-8 text-center text-[var(--text-muted)]">Submission not found.</div>;

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={() => navigate('/student/submissions')}>
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Submissions
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              aria-label="Previous submitted problem"
              disabled={problemIndex <= 0}
              onClick={() => navigateToProblem(problemIndex - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <select
              aria-label="Select submitted problem"
              value={submission.questionId}
              onChange={(event) => {
                const index = problemSubmissions.findIndex((item) => item.questionId === event.target.value);
                navigateToProblem(index);
              }}
              className="max-w-[240px] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-primary)]"
            >
              {problemSubmissions.map((item) => (
                <option key={item.questionId} value={item.questionId}>{item.questionTitle}</option>
              ))}
            </select>
            <Button
              variant="outline"
              size="sm"
              aria-label="Next submitted problem"
              disabled={problemIndex < 0 || problemIndex >= problemSubmissions.length - 1}
              onClick={() => navigateToProblem(problemIndex + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          {submission.assessmentId && (
          <Link to={`/student/assessments/${submission.assessmentId}/question/${submission.questionId}`}>
            <Button variant="primary" size="sm">
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              Retry in IDE
            </Button>
          </Link>
          )}
        </div>
      </div>

      {/* Submission Overview Card */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-default)]">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant={submission.status === 'ACCEPTED' ? 'success' : 'danger'} size="md">
                {submission.status}
              </Badge>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{submission.questionTitle}</h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">Submitted {formatDate(submission.createdAt)}</p>
          </div>

          <div className="text-right">
            <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {submission.score} / {submission.totalPoints} PTS
            </span>
          </div>
        </div>

        {/* Telemetry Metrics */}
        <div className="grid grid-cols-3 gap-4 pt-2 text-xs">
          <div className="p-3 bg-[var(--bg-surface-secondary)] rounded-xl border border-[var(--border-default)] space-y-1">
            <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Test Cases:
            </span>
            <p className="font-mono text-sm font-bold text-[var(--text-primary)]">
              {submission.testsPassed} / {submission.totalTests} Passed
            </p>
          </div>

          <div className="p-3 bg-[var(--bg-surface-secondary)] rounded-xl border border-[var(--border-default)] space-y-1">
            <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--text-muted)]" /> Runtime:
            </span>
            <p className="font-mono text-sm font-bold text-[var(--text-primary)]">{submission.runtimeMs} ms</p>
          </div>

          <div className="p-3 bg-[var(--bg-surface-secondary)] rounded-xl border border-[var(--border-default)] space-y-1">
            <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-purple-600 dark:text-purple-400" /> Memory:
            </span>
            <p className="font-mono text-sm font-bold text-[var(--text-primary)]">{submission.memoryMB} MB</p>
          </div>
        </div>
      </Card>

      {/* Code Viewer */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 bg-[var(--bg-surface-secondary)] border-b border-[var(--border-default)] flex items-center justify-between">
          <CardTitle className="text-xs font-mono text-[var(--text-primary)]">
            Source Code ({submission.language})
          </CardTitle>
        </div>
        <pre className="p-5 bg-[var(--bg-surface)] font-mono text-xs text-[var(--text-primary)] overflow-x-auto leading-relaxed border-none">
          {submission.code}
        </pre>
      </Card>
    </div>
  );
};

export const StudentAssignmentsPage: React.FC = () => {
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedAssignmentId = searchParams.get('assignmentId');
  const selectedAssignment = assignments.find((assignment) => assignment.id === selectedId);

  useEffect(() => {
    let active = true;
    studentService.getAssignments().then((items) => {
      if (!active) return;
      setAssignments(items);
      const requestedAssignment = items.find((assignment) => assignment.id === requestedAssignmentId);
      if (requestedAssignment) {
        setSelectedId(requestedAssignment.id);
        setContent(requestedAssignment.studentSubmission?.content || '');
      }
    }).catch((loadError: unknown) => {
      if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load assignments.');
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [requestedAssignmentId]);

  useEffect(() => {
    if (!selectedAssignment) return;
    document.getElementById('selected-assignment')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, [selectedAssignment]);

  const submitAssignment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedAssignment || !content.trim()) return;
    setIsSaving(true);
    setError(null);
    try {
      const submission = await studentService.submitAssignment(selectedAssignment.id, content.trim());
      setAssignments((current) => current.map((assignment) =>
        assignment.id === selectedAssignment.id ? { ...assignment, studentSubmission: submission } : assignment
      ));
      setContent('');
      setSelectedId(null);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to submit assignment.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Course Assignments & Problem Sets</h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
          Submit weekly coding exercises, lab solutions, and project repositories.
        </p>
      </div>

      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {isLoading && <p role="status" className="text-sm text-[var(--text-secondary)]">Loading your assignments...</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.map((ag) => (
          <Card
            key={ag.id}
            id={`assignment-${ag.id}`}
            className={`p-5 flex flex-col justify-between space-y-4 ${requestedAssignmentId === ag.id ? 'ring-2 ring-blue-500' : ''}`}
            hoverable
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <Badge variant="primary" size="sm">Lab Task</Badge>
                <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">{ag.totalPoints} PTS</span>
              </div>
              <h3 className="font-bold text-[var(--text-primary)] text-sm">{ag.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{ag.description}</p>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--border-default)] text-xs">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span className="text-[var(--text-muted)]">Due:</span>
                <span className="font-medium text-[var(--text-primary)]">{formatDate(ag.dueDate)}</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span className="text-[var(--text-muted)]">Status:</span>
                <span className="text-[var(--text-primary)] font-semibold">
                  {ag.studentSubmission
                    ? `${ag.studentSubmission.status}${ag.studentSubmission.grade === undefined ? '' : ` (${ag.studentSubmission.grade}/${ag.studentSubmission.maxGrade})`}`
                    : 'Not submitted'}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                disabled={!ag.studentSubmission && ag.status !== 'ACTIVE'}
                onClick={() => {
                  const nextSelectedId = selectedId === ag.id ? null : ag.id;
                  setSelectedId(nextSelectedId);
                  setContent(nextSelectedId ? ag.studentSubmission?.content || '' : '');
                  setSearchParams(nextSelectedId ? { assignmentId: nextSelectedId } : {}, { replace: true });
                  setError(null);
                }}
              >
                {ag.studentSubmission
                  ? selectedId === ag.id ? 'Close Submission' : 'View Submission'
                  : ag.status === 'ACTIVE' ? selectedId === ag.id ? 'Close Submission' : 'Submit Assignment' : 'Closed'}
              </Button>
            </div>
          </Card>
        ))}
        {!isLoading && !assignments.length && !error && <p className="text-sm text-[var(--text-secondary)]">No assignments are assigned to your batches.</p>}
      </div>
      {selectedAssignment && (
        <Card id="selected-assignment" className="p-5 space-y-4">
          <div>
            <h3 className="font-semibold text-[var(--text-primary)]">{selectedAssignment.title}</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1">{selectedAssignment.description}</p>
          </div>
          {selectedAssignment.studentSubmission ? (
            <div className="space-y-2">
              <p className="text-xs text-[var(--text-muted)]">
                Submitted {formatDate(selectedAssignment.studentSubmission.submittedAt)}
                {selectedAssignment.studentSubmission.feedback && ` • ${selectedAssignment.studentSubmission.feedback}`}
              </p>
              <pre className="max-h-80 overflow-auto rounded-lg bg-[var(--bg-surface-secondary)] p-3 text-xs whitespace-pre-wrap">{selectedAssignment.studentSubmission.content}</pre>
            </div>
          ) : (
            <form onSubmit={submitAssignment} className="space-y-3">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Your solution or submission notes
                <textarea
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  rows={8}
                  required
                  className="mt-2 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-secondary)] p-3 font-mono text-xs text-[var(--text-primary)]"
                />
              </label>
              <Button type="submit" variant="primary" size="sm" isLoading={isSaving} disabled={!content.trim()}>
                Submit work
              </Button>
            </form>
          )}
        </Card>
      )}
    </div>
  );
};
