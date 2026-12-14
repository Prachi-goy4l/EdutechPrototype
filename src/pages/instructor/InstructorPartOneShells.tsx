import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  BarChart3,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCode2,
  GraduationCap,
  Layers,
  Mail,
  Megaphone,
  Radio,
  RefreshCw,
  Terminal,
  Trophy,
  User as UserIcon,
  Video,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLiveClassStore } from '@/stores/useLiveClassStore';
import {
  InstructorBatchDetails,
  InstructorScheduleItem,
  instructorService,
} from '@/services/instructorService';
import { formatDate } from '@/lib/utils';

export const InstructorClassesPage: React.FC = () => {
  const { user } = useAuthStore();
  const { classes } = useLiveClassStore();

  const [schedule, setSchedule] = useState<InstructorScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'LIVE' | 'SCHEDULED' | 'COMPLETED'>('ALL');

  const loadSchedule = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const snapshot = await instructorService.getDashboardSnapshot(user, classes);
      const combined = [...snapshot.todaysSchedule, ...snapshot.upcomingClasses];
      const unique = Array.from(new Map(combined.map((item) => [item.id, item])).values());
      setSchedule(unique);
    } catch (err: any) {
      setError(err?.message || 'Unable to load class schedule.');
    } finally {
      setLoading(false);
    }
  }, [user, classes]);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const filtered = schedule.filter((item) => statusFilter === 'ALL' || item.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">My Classes & Schedule</h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Upcoming and live sessions for your assigned batches.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/instructor/attendance">
            <Button variant="outline" size="sm">
              <CalendarCheck className="w-4 h-4" />
              Attendance Logs
            </Button>
          </Link>
          <Link to="/instructor/live-classroom">
            <Button variant="primary" size="sm">
              <Video className="w-4 h-4" />
              Open Live Classroom
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'LIVE', 'SCHEDULED', 'COMPLETED'] as const).map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <Card className="p-8 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">{error}</p>
          <Button variant="primary" size="sm" onClick={loadSchedule}>
            <RefreshCw className="w-4 h-4" />
            Retry
          </Button>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <Calendar className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">No scheduled classes found</p>
          <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
            Full class scheduling controls (create, edit, reschedule, cancel) are planned for Part 2. You can start an instant live classroom right now.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <Card key={item.id} className="p-5 flex flex-col justify-between gap-4" hoverable>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={item.status === 'LIVE' ? 'success' : 'primary'} size="sm">
                    {item.status === 'LIVE' && <Radio className="w-3 h-3 animate-pulse" />}
                    {item.status}
                  </Badge>
                  <span className="text-xs font-mono text-[var(--text-muted)]">{item.durationMinutes} mins</span>
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{item.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{item.batchName}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-default)] text-xs">
                <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)] font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDate(item.date)} · {item.time}
                </span>
                <Link to={item.targetRoute}>
                  <Button variant="outline" size="sm">
                    Enter Session
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

interface ModuleShellProps {
  badge: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  primaryCta?: { label: string; to: string };
  secondaryCta?: { label: string; to: string };
  capabilities: string[];
}

const ModuleShellCard: React.FC<ModuleShellProps> = ({
  badge,
  title,
  description,
  icon,
  primaryCta,
  secondaryCta,
  capabilities,
}) => (
  <div className="space-y-6">
    <Card className="p-6 sm:p-8">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] text-[var(--text-primary)] shrink-0">
            {icon}
          </div>
          <div className="space-y-2">
            <Badge variant="outline" size="sm">
              {badge}
            </Badge>
            <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">{title}</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">{description}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {secondaryCta && (
            <Link to={secondaryCta.to}>
              <Button variant="outline" size="sm">
                {secondaryCta.label}
              </Button>
            </Link>
          )}
          {primaryCta && (
            <Link to={primaryCta.to}>
              <Button variant="primary" size="sm">
                {primaryCta.label}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-[var(--border-default)]">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
          Included Module Scope
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {capabilities.map((cap) => (
            <div
              key={cap}
              className="p-3 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] flex items-center gap-2.5 text-xs text-[var(--text-primary)]"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{cap}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  </div>
);

export const InstructorChallengesPage: React.FC = () => (
  <ModuleShellCard
    badge="Academic Management · Scheduled Next"
    title="Coding Challenges"
    description="Create timed programming challenges, configure difficulty points and curated test suites, and monitor batch participation."
    icon={<Trophy className="w-6 h-6" />}
    primaryCta={{ label: 'Open Question Bank', to: '/instructor/questions' }}
    secondaryCta={{ label: 'View Problem Library', to: '/instructor/problem-library' }}
    capabilities={[
      'Difficulty & point configuration',
      'Category & tag management',
      'Hidden & sample test cases',
      'Batch participation leaderboard',
      'Live challenge status monitoring',
      'Reusable challenge problem sets',
    ]}
  />
);

export const InstructorSubmissionsPage: React.FC = () => (
  <ModuleShellCard
    badge="Classroom & Evaluation · Scheduled Next"
    title="Student Submissions"
    description="Inspect student code executions across assigned batches with language, verdict, runtime, memory usage, and compiler output."
    icon={<Terminal className="w-6 h-6" />}
    primaryCta={{ label: 'Review Assignments', to: '/instructor/assignments' }}
    secondaryCta={{ label: 'Student Profiles', to: '/instructor/students' }}
    capabilities={[
      'Source code inspection viewer',
      'Execution status & test-case breakdown',
      'Runtime (ms) & memory (KB) metrics',
      'Compilation & stderr error logs',
      'Filter by batch, student, or verdict',
      'Protected hidden test-case verification',
    ]}
  />
);

export const InstructorEvaluationsPage: React.FC = () => (
  <ModuleShellCard
    badge="Classroom & Evaluation · Scheduled Next"
    title="Evaluation & Grading"
    description="Evaluate pending assignment turn-ins and subjective coding assessments, award manual scores, and maintain audit grading history."
    icon={<ClipboardCheck className="w-6 h-6" />}
    primaryCta={{ label: 'Grade Assignments', to: '/instructor/assignments' }}
    secondaryCta={{ label: 'Monitor Assessments', to: '/instructor/assessments' }}
    capabilities={[
      'Pending grading queue by batch',
      'Inline code review & rubric marks',
      'Personalized instructor feedback',
      'Full evaluation & audit trail',
      'Assessment override & regrading',
      'Student score synchronization',
    ]}
  />
);

export const InstructorAnnouncementsPage: React.FC = () => (
  <ModuleShellCard
    badge="Communication & Insights · Scheduled Next"
    title="Batch Announcements"
    description="Publish or schedule targeted announcements to your assigned batches and notify enrolled students instantaneously."
    icon={<Megaphone className="w-6 h-6" />}
    primaryCta={{ label: 'Notifications Feed', to: '/instructor/notifications' }}
    secondaryCta={{ label: 'My Batches', to: '/instructor/batches' }}
    capabilities={[
      'Target single or multiple assigned batches',
      'Immediate publish or future scheduling',
      'Edit and archive posted notices',
      'Automated student notification triggers',
      'Searchable announcement history',
      'Priority & pinned class alerts',
    ]}
  />
);

export const InstructorPerformancePage: React.FC = () => (
  <ModuleShellCard
    badge="Communication & Insights · Scheduled Next"
    title="Student Performance Insights"
    description="Analyze batch-wise progression, assessment distributions, assignment completion rates, and topic-level strengths and gaps."
    icon={<BarChart3 className="w-6 h-6" />}
    primaryCta={{ label: 'Open Analytics', to: '/instructor/analytics' }}
    secondaryCta={{ label: 'View Reports', to: '/instructor/reports' }}
    capabilities={[
      'Batch-wise average & distribution charts',
      'Individual student readiness trends',
      'Assessment score breakdown',
      'Assignment on-time completion rates',
      'Topic strengths & weakness heatmaps',
      'Exportable faculty performance reports',
    ]}
  />
);

export const InstructorProfilePage: React.FC = () => {
  const { user } = useAuthStore();
  const { classes } = useLiveClassStore();
  const [batches, setBatches] = useState<InstructorBatchDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    instructorService
      .getAssignedBatches(user, classes)
      .then((res) => setBatches(res.batches))
      .finally(() => setLoading(false));
  }, [user, classes]);

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'Faculty'}`}
              alt={user?.name || 'Instructor'}
              className="w-16 h-16 rounded-2xl border border-[var(--border-default)] object-cover bg-[var(--bg-surface-secondary)]"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-[var(--text-primary)]">{user?.name || 'Instructor'}</h2>
                <Badge variant="primary" size="sm">
                  {user?.role || 'INSTRUCTOR'}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                {(user as { designation?: string } | null)?.designation || 'Faculty Instructor'}
                {user?.departmentName ? ` · ${user.departmentName}` : ''}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  {user?.email}
                </span>
                {user?.collegeName && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    {user.collegeName}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Link to="/instructor/settings">
            <Button variant="outline" size="sm">
              Account Settings
            </Button>
          </Link>
        </div>

        {user?.bio && (
          <p className="mt-5 pt-5 border-t border-[var(--border-default)] text-xs sm:text-sm text-[var(--text-secondary)]">
            {user.bio}
          </p>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 space-y-4">
          <CardHeader className="pb-2">
            <CardTitle>Academic Details</CardTitle>
          </CardHeader>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-[var(--border-default)]">
              <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5" /> Faculty ID
              </span>
              <span className="font-mono font-semibold text-[var(--text-primary)]">{user?.id}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--border-default)]">
              <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> Designation
              </span>
              <span className="font-semibold text-[var(--text-primary)]">
                {(user as { designation?: string } | null)?.designation || 'Senior Instructor'}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--border-default)]">
              <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" /> Department
              </span>
              <span className="font-semibold text-[var(--text-primary)]">
                {user?.departmentName || 'Computer Science & Eng.'}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Institution
              </span>
              <span className="font-semibold text-[var(--text-primary)]">
                {user?.collegeName || 'CodePulse Engineering'}
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2 space-y-4">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Assigned Courses & Batches</CardTitle>
            <Link to="/instructor/batches">
              <Button variant="ghost" size="sm">
                View All <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardHeader>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
            </div>
          ) : batches.length === 0 ? (
            <div className="p-6 text-center border border-dashed border-[var(--border-default)] rounded-xl">
              <Layers className="w-6 h-6 text-[var(--text-muted)] mx-auto mb-2" />
              <p className="text-xs text-[var(--text-secondary)]">No batches assigned to this profile.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {batches.map((batch) => (
                <div
                  key={batch.id}
                  className="p-4 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[var(--text-primary)]">{batch.name}</span>
                      <Badge variant="outline" size="sm" className="font-mono">
                        {batch.code}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {batch.programTrack} · {batch.academicTerm}
                    </p>
                  </div>
                  <Badge variant={batch.status === 'ACTIVE' ? 'success' : 'outline'} size="sm">
                    {batch.enrolledStudents.length || batch.studentCount} students
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
