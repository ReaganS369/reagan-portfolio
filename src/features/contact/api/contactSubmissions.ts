/** @format */

import { getSupabase } from '@/src/lib/supabase/client';

export type ContactSubmissionInput = {
  name: string;
  email: string;
  project: string | null;
  message: string;
};

export async function createContactSubmission(
  input: ContactSubmissionInput,
): Promise<void> {
  const { error } = await (await getSupabase()).from('contact_submissions').insert(input);

  if (error) throw error;
}
