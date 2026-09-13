import { createServerFn } from '@tanstack/react-start';
import { accountActivityDescriptions } from '@/types/account-activity';
import { insertAccountActivity } from '@/lib/account-activity/account-activity.server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { profileSchema } from '@/types/user';

async function requireCurrentUser() {
  const supabase = createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    throw new Error('You must be signed in to manage your profile.');
  }
  return { supabase, user: data.user };
}

export const getCurrentProfile = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { supabase, user } = await requireCurrentUser();
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('username, birthdate, country, created_at, updated_at')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw new Error('Unable to load your profile.');

    return {
      user: {
        email: user.email,
        created_at: user.created_at,
        email_confirmed_at: user.email_confirmed_at,
      },
      profile,
    };
  },
);

export const updateCurrentProfile = createServerFn({ method: 'POST' })
  .validator(profileSchema)
  .handler(async ({ data }) => {
    const { supabase, user } = await requireCurrentUser();
    const { data: profile, error } = await supabase
      .from('profiles')
      .update({
        username: data.username,
        birthdate: data.birthdate,
        country: data.country,
      })
      .eq('id', user.id)
      .select('username, birthdate, country, created_at, updated_at')
      .maybeSingle();

    if (error) throw new Error('Unable to update your profile.');
    if (!profile) throw new Error('Your profile record is unavailable.');

    try {
      await insertAccountActivity(
        user.id,
        'account_updated',
        accountActivityDescriptions.account_updated,
      );
    } catch (activityError) {
      console.error('Unable to record profile update activity', activityError);
    }

    return profile;
  });
