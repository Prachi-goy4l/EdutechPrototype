import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Building2,
  Calendar,
  Clock,
  Layers,
  RefreshCw,
  Search,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate } from '@/lib/utils';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLiveClassStore } from '@/stores/useLiveClassStore';
import { InstructorBatchDetails, instructorService } from '@/services/instructorService';

export const InstructorBatchesPage: React.FC = () => {
  const { user } = useAuthStore();
  const { classes } = useLiveClassStore();

  const [batches, setBatches] = useState<InstructorBatchDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'UPCOMING' | 'COMPLETED' | 'ARCHIVED'>('ALL');
  const [selectedBatch, setSelectedBatch] = useState<InstructorBatchDetails | null>(null);

  const loadBatches = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const result = await instructorService.getAssignedBatches(user, classes);
      setBatches(result.batches);
    } catch (err: any) {
      setError(err?.message || 'Unable to load assigned batches.');
    } finally {
      setLoading(false);
    }
  }, [user, classes]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  const filteredBatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter((b) => {
      const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
      const matchesSearch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.programTrack.toLowerCase().includes(q) ||
        b.departmentName.toLowerCase().includes(q) ||
        b.academicTerm.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [batches, search, statusFilter]);

  const statusBadgeVariant = (status: InstructorBatchDetails['status']) => {
    if (status === 'ACTIVE') return 'success';
    if (status === 'UPCOMING') return 'primary';
    if (status === 'COMPLETED') return 'purple';
    return 'default';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            My Assigned Batches
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Manage cohorts assigned to {user?.name || 'you'}, review schedules, track enrollment, and monitor batch performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadBatches} disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Link to="/instructor/students">
            <Button variant="primary" size="sm">
              <Users className="w-3.5 h-3.5 mr-1.5" />
              My Students
            </Button>
          </Link>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="flex-1">
            <Input
              placeholder="Search by batch name, code, course track, department, or term..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<Search className="w-4 h-4 text-[var(--text-muted)]" />}
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'ACTIVE', 'UPCOMING', 'COMPLETED', 'ARCHIVED'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent'
                    : 'bg-[var(--bg-surface-secondary)] text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-hover)]'
                }`}
              >
                {status === 'ALL' ? `All (${batches.length})` : status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Error State */}
      {error && (
        <Card className="p-6 border-rose-500/40 bg-rose-500/5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Failed to load assigned batches</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{error}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={loadBatches}>
              Try Again
            </Button>
          </div>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((idx) => (
            <Card key={idx} className="p-5 space-y-4">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-16" />
              </div>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-2 w-full" />
              <Skeleton className="h-9 w-full" />
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredBatches.length === 0 && (
        <Card className="p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] flex items-center justify-center mx-auto">
            <Layers className="w-6 h-6 text-[var(--text-muted)]" />
          </div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            {batches.length === 0 ? 'No Batches Assigned Yet' : 'No Matching Batches Found'}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
            {batches.length === 0
              ? 'Batches assigned to you by your Department Co-ordinator will appear here automatically.'
              : 'Try adjusting your search query or clearing the status filter.'}
          </p>
          {batches.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
              }}
            >
              Reset Filters
            </Button>
          )}
        </Card>
      )}

      {/* Batches Grid */}
      {!loading && !error && filteredBatches.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBatches.map((batch) => (
            <Card key={batch.id} className="p-5 flex flex-col justify-between space-y-4" hoverable>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="primary" size="sm">{batch.code}</Badge>
                  <Badge variant={statusBadgeVariant(batch.status)} size="sm">{batch.status}</Badge>
                </div>

                <div>
                  <h3 className="font-bold text-[var(--text-primary)] text-sm leading-snug">{batch.name}</h3>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{batch.programTrack}</span>
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{batch.departmentName}</span>
                  </p>
                </div>

                {/* Progress & Batch Score */}
                <div className="p-3 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--text-muted)]">Batch Avg Score</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {batch.avgPerformanceScore}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--text-muted)]">Syllabus Progress</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">{batch.progress}%</span>
                  </div>
                  <div className="w-full bg-[var(--bg-surface)] rounded-full h-1.5 overflow-hidden border border-[var(--border-default)]">
                    <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${batch.progress}%` }} />
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-[var(--border-default)] text-xs">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span className="text-[var(--text-muted)]">Enrolled Students:</span>
                  <span className="font-mono font-bold text-[var(--text-primary)]">
                    {batch.studentCount} / {batch.maxCapacity}
                  </span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)] gap-2">
                  <span className="text-[var(--text-muted)] shrink-0">Schedule:</span>
                  <span className="text-[var(--text-primary)] text-right truncate">{batch.schedule || 'Flexible'}</span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span className="text-[var(--text-muted)]">Term:</span>
                  <span className="text-[var(--text-primary)]">{batch.academicTerm}</span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => setSelectedBatch(batch)}
                >
                  View Details &amp; Schedule
                </Button>
                <Link to="/instructor/classes">
                  <Button variant="outline" size="sm" title="Manage Class Schedule">
                    <Calendar className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Batch Detail Modal */}
      <Modal
        isOpen={Boolean(selectedBatch)}
        onClose={() => setSelectedBatch(null)}
        title={selectedBatch ? `${selectedBatch.code} — ${selectedBatch.name}` : 'Batch Details'}
        maxWidth="2xl"
      >
        {selectedBatch && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)]">
                <div className="text-[var(--text-muted)]">Students</div>
                <div className="text-base font-bold font-mono text-[var(--text-primary)] mt-0.5">
                  {selectedBatch.studentCount} / {selectedBatch.maxCapacity}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)]">
                <div className="text-[var(--text-muted)]">Batch Avg</div>
                <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {selectedBatch.avgPerformanceScore}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)]">
                <div className="text-[var(--text-muted)]">Active Tests</div>
                <div className="text-base font-bold font-mono text-[var(--text-primary)] mt-0.5">
                  {selectedBatch.activeAssessmentsCount}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)]">
                <div className="text-[var(--text-muted)]">Upcoming Classes</div>
                <div className="text-base font-bold font-mono text-[var(--text-primary)] mt-0.5">
                  {selectedBatch.upcomingSessionsCount}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-default)] space-y-2">
              <div className="font-semibold text-[var(--text-primary)]">Course &amp; Department Details</div>
              <p className="text-[var(--text-secondary)] leading-relaxed">{selectedBatch.description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[var(--border-default)]">
                <div>
                  <span className="text-[var(--text-muted)]">College:</span>{' '}
                  <span className="text-[var(--text-primary)] font-medium">{selectedBatch.collegeName}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Department:</span>{' '}
                  <span className="text-[var(--text-primary)] font-medium">{selectedBatch.departmentName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span className="text-[var(--text-primary)]">{selectedBatch.schedule || 'Schedule TBD'}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Duration:</span>{' '}
                  <span className="text-[var(--text-primary)]">
                    {formatDate(selectedBatch.startDate)} – {formatDate(selectedBatch.endDate)}
                  </span>
                </div>
              </div>
            </div>

            {selectedBatch.topics.length > 0 && (
              <div className="space-y-2">
                <div className="font-semibold text-[var(--text-primary)]">Curriculum Topics</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedBatch.topics.map((topic) => (
                    <Badge key={topic} variant="default" size="sm">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--text-primary)]">
                  Enrolled Roster Preview ({selectedBatch.enrolledStudents.length})
                </span>
                <Link
                  to="/instructor/students"
                  onClick={() => setSelectedBatch(null)}
                  className="text-xs font-medium text-[var(--text-primary)] hover:underline"
                >
                  Open My Students →
                </Link>
              </div>
              {selectedBatch.enrolledStudents.length === 0 ? (
                <p className="text-[var(--text-muted)] p-3 rounded-lg bg-[var(--bg-surface-secondary)] border border-[var(--border-default)]">
                  No student profiles linked directly in the active view yet.
                </p>
              ) : (
                <div className="max-h-48 overflow-y-auto divide-y divide-[var(--border-default)] rounded-xl border border-[var(--border-default)]">
                  {selectedBatch.enrolledStudents.map((st) => (
                    <div key={st.id} className="p-2.5 flex items-center justify-between bg-[var(--bg-surface)]">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={st.avatar}
                          alt={st.name}
                          className="w-7 h-7 rounded-full object-cover border border-[var(--border-default)]"
                        />
                        <div>
                          <div className="font-semibold text-[var(--text-primary)]">{st.name}</div>
                          <div className="text-[11px] text-[var(--text-muted)]">{st.email}</div>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {st.performanceScore ?? 0}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[var(--border-default)]">
              <Link to="/instructor/live-sessions" onClick={() => setSelectedBatch(null)}>
                <Button variant="primary" size="sm">
                  <Video className="w-3.5 h-3.5 mr-1.5" />
                  Launch Live Class
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
