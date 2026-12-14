-- ============================================================================
-- EdutechPrototype / CodePulse — Wipe All Dummy / Demo Rows
-- Run in Supabase SQL Editor to reset all 13 tables to a clean empty state.
-- ============================================================================

truncate table
  public.audit_logs,
  public.instructor_preferences,
  public.announcements,
  public.submissions,
  public.assignment_submissions,
  public.assignments,
  public.assessments,
  public.question_test_cases,
  public.questions,
  public.class_sessions,
  public.batch_enrollments,
  public.batches,
  public.profiles
restart identity cascade;

-- Tip: After signing up / signing in with your real email, you can promote
-- your account role in Supabase using:
--   update public.profiles set role = 'INSTRUCTOR' where email = 'your-email@company.com';
