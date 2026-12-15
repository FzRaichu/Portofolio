-- The cached REST response must contain public profile fields only, even before
-- the application's DTO filter. Reject accidental private/unknown JSON keys.
alter table public.site_profile add constraint site_profile_public_fields check (
  content - array[
    'name','role','email','githubUrl','tagline','bio','location','education',
    'studyTitle','studyMajor','workTitle','workType','workOrganization',
    'linkedinUrl','instagramUrl','resumeUrl'
  ]::text[] = '{}'::jsonb
);
