-- How often a topic comes up is now three named levels (A4): Now and then (1),
-- Regularly (3) and Often (5), with 0 for Off. Saved 2s round down to Now and
-- then and saved 4s round up to Often, keeping the learner's lean.
update public.user_topics set interest = 1 where interest = 2;
update public.user_topics set interest = 5 where interest = 4;

alter table public.user_topics drop constraint user_topics_interest_check;
alter table public.user_topics add constraint user_topics_interest_check check (interest in (0, 1, 3, 5));
