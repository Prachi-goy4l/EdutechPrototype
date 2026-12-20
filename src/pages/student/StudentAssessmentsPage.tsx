import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Play, Shield } from 'lucide-react';
import {
  studentService,
  StudentAssessment,
  StudentExecutionLog,
  StudentSubmission,
} from '@/services/studentService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const StudentAssessmentsPage: React.FC = () => {
  const [assessments, setAssessments] = useState<StudentAssessment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const requestedAssessmentId = searchParams.get('assessmentId');

  useEffect(() => {
    let active = true;
    studentService.getAssessments()
      .then((result) => {
        if (active) setAssessments(result);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load assessments.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isLoading || !requestedAssessmentId || !assessments.some((assessment) => assessment.id === requestedAssessmentId)) {
      return;
    }
    document.getElementById(`assessment-${requestedAssessmentId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, [assessments, isLoading, requestedAssessmentId]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Coding Assessments & Tests</h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
          Proctored programming evaluations, benchmark mid-terms, and certification exams.
        </p>
      </div>

      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {isLoading && <p role="status" className="text-sm text-[var(--text-secondary)]">Loading your assessments...</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assessments.map((as) => (
          <Card
            key={as.id}
            id={`assessment-${as.id}`}
            className={`p-5 flex flex-col justify-between space-y-4 ${requestedAssessmentId === as.id ? 'ring-2 ring-blue-500' : ''}`}
            hoverable
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <Badge
                  variant={
                    as.status === 'IN_PROGRESS'
                      ? 'success'
                      : as.status === 'UPCOMING'
                      ? 'primary'
                      : 'default'
                  }
                  size="sm"
                >
                  {as.status}
                </Badge>
                <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">{as.totalPoints} PTS</span>
              </div>

              <h3 className="font-bold text-[var(--text-primary)] text-sm">{as.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{as.description}</p>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--border-default)] text-xs">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span className="text-[var(--text-muted)]">Duration:</span>
                <span className="font-mono font-medium text-[var(--text-primary)]">{as.durationMinutes} Minutes</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span className="text-[var(--text-muted)]">Tasks:</span>
                <span className="font-mono font-medium text-[var(--text-primary)]">{as.questionsCount} Algorithmic Problems</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span className="text-[var(--text-muted)]">Proctor Mode:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  {as.settings.proctoring.enableWebcam ? 'Webcam + Fullscreen' : 'Standard'}
                </span>
              </div>
              <div className="flex justify-between gap-3 text-[var(--text-secondary)]">
                <span className="text-[var(--text-muted)]">Opens:</span>
                <span className="text-right font-medium text-[var(--text-primary)]">
                  {new Date(as.startTime).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-3 text-[var(--text-secondary)]">
                <span className="text-[var(--text-muted)]">Closes:</span>
                <span className="text-right font-medium text-[var(--text-primary)]">
                  {new Date(as.endTime).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="pt-2">
              {!as.questionIds.length ? (
                <p className="text-center text-xs text-[var(--text-muted)]">No available questions.</p>
              ) : as.status === 'IN_PROGRESS' ? (
                <Link to={`/student/assessments/${as.id}/question/${as.questionIds[0]}`} className="block">
                  <Button variant="primary" size="sm" className="w-full">
                    <Play className="w-3.5 h-3.5 mr-1.5" />
                    Start Assessment
                  </Button>
                </Link>
              ) : (
                <Button variant="outline" size="sm" className="w-full" disabled>
                  {as.status === 'UPCOMING'
                    ? 'Not Yet Available'
                    : as.status === 'COMPLETED' ? 'Completed' : 'Expired'}
                </Button>
              )}
            </div>
          </Card>
        ))}
        {!isLoading && !error && assessments.length === 0 && <p className="text-sm text-[var(--text-secondary)]">No assessments are assigned to your batches.</p>}
      </div>
    </div>
  );
};

export const StudentSubmissionsPage: React.FC = () => {
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [executionLogs, setExecutionLogs] = useState<StudentExecutionLog[]>([]);
  const [activeTab, setActiveTab] = useState<'submissions' | 'executions'>('submissions');
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadSubmissions = async () => {
      try {
        const result = await studentService.getSubmissions();
        if (active) {
          setSubmissions(result);
          setSubmissionError(null);
        }
      } catch (loadError) {
        if (active) {
          setSubmissionError(loadError instanceof Error ? loadError.message : 'Unable to load submissions.');
        }
      }
    };
    const loadExecutionLogs = async () => {
      try {
        const result = await studentService.getExecutionLogs();
        if (active) {
          setExecutionLogs(result);
          setExecutionError(null);
        }
      } catch (loadError) {
        if (active) {
          setExecutionError(loadError instanceof Error ? loadError.message : 'Unable to load execution logs.');
        }
      }
    };
    const refresh = () => {
      void loadSubmissions();
      void loadExecutionLogs();
    };

    refresh();
    window.addEventListener('focus', refresh);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      active = false;
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">My Code History</h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
          Submitted solutions and code runs are recorded separately.
        </p>
      </div>

      <div className="flex gap-2" role="tablist" aria-label="Code history">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'submissions'}
          onClick={() => setActiveTab('submissions')}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${activeTab === 'submissions' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'bg-[var(--bg-surface-secondary)] text-[var(--text-secondary)]'}`}
        >
          My Submissions ({submissions.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'executions'}
          onClick={() => setActiveTab('executions')}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${activeTab === 'executions' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'bg-[var(--bg-surface-secondary)] text-[var(--text-secondary)]'}`}
        >
          Execution Log ({executionLogs.length})
        </button>
      </div>

      {activeTab === 'submissions' && submissionError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{submissionError}</p>}
      {activeTab === 'executions' && executionError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{executionError}</p>}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl overflow-hidden shadow-[var(--card-shadow)]">
        <div className="overflow-x-auto">
          {activeTab === 'submissions' ? (
          <table className="w-full text-left text-xs text-[var(--text-secondary)]">
            <thead className="bg-[var(--bg-surface-secondary)] border-b border-[var(--border-default)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="py-3 px-4 font-semibold">Problem Title</th>
                <th className="py-3 px-4 font-semibold">Attempt</th>
                <th className="py-3 px-4 font-semibold">Submitted</th>
                <th className="py-3 px-4 font-semibold">Language</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Tests Passed</th>
                <th className="py-3 px-4 font-semibold">Runtime</th>
                <th className="py-3 px-4 font-semibold">Score</th>
                <th className="py-3 px-4 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {submissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-[var(--bg-surface-hover)] transition">
                  <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">{sub.questionTitle}</td>
                  <td className="py-3.5 px-4 font-mono text-[var(--text-secondary)]">
                    #{sub.attemptNumber}
                  </td>
                  <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                    {new Date(sub.submittedAt).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[var(--text-primary)]">{sub.language}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={sub.status === 'ACCEPTED' ? 'success' : 'danger'} size="sm">
                      {sub.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[var(--text-primary)]">
                    {sub.testsPassed} / {sub.totalTests}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[var(--text-muted)]">{sub.runtimeMs} ms</td>
                  <td className="py-3.5 px-4 font-mono text-emerald-600 dark:text-emerald-400 font-bold">{sub.score} PTS</td>
                  <td className="py-3.5 px-4 text-right">
                    <Link to={`/student/submissions/${sub.id}`}>
                      <Button variant="outline" size="sm">
                        Inspect
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {!submissionError && submissions.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 px-4 text-center text-[var(--text-muted)]">
                    No solutions submitted yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          ) : (
            <table className="w-full text-left text-xs text-[var(--text-secondary)]">
              <thead className="bg-[var(--bg-surface-secondary)] border-b border-[var(--border-default)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Problem Title</th>
                  <th className="py-3 px-4 font-semibold">Run</th>
                  <th className="py-3 px-4 font-semibold">Executed</th>
                  <th className="py-3 px-4 font-semibold">Language</th>
                  <th className="py-3 px-4 font-semibold">Result</th>
                  <th className="py-3 px-4 font-semibold">Tests Passed</th>
                  <th className="py-3 px-4 font-semibold">Runtime</th>
                  <th className="py-3 px-4 font-semibold">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)]">
                {executionLogs.map((run) => (
                  <tr key={run.id} className="hover:bg-[var(--bg-surface-hover)] transition">
                    <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">{run.questionTitle}</td>
                    <td className="py-3.5 px-4 font-mono">#{run.attemptNumber}</td>
                    <td className="py-3.5 px-4">{new Date(run.executedAt).toLocaleString()}</td>
                    <td className="py-3.5 px-4 font-mono text-[var(--text-primary)]">{run.language}</td>
                    <td className="py-3.5 px-4">
                      <Badge variant={run.status === 'ACCEPTED' ? 'success' : 'danger'} size="sm">
                        {run.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-mono">{run.passedTests} / {run.totalTests}</td>
                    <td className="py-3.5 px-4 font-mono">{run.executionTimeMs} ms</td>
                    <td className="py-3.5 px-4 font-mono">{run.score} / {run.maxScore}</td>
                  </tr>
                ))}
                {!executionError && executionLogs.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 px-4 text-center text-[var(--text-muted)]">
                      No code runs recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
