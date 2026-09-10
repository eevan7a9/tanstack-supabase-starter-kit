import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth/use-auth';
import { getAuthErrorMessage } from '@/lib/auth/auth-error';

export default function GoogleButton({
  className,
  redirect,
}: {
  className?: string;
  redirect?: string;
}) {
  const auth = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function signInWithGoogle() {
    try {
      setIsSubmitting(true);
      await auth.signInWithGoogle(redirect);
    } catch (signInError) {
      const message = getAuthErrorMessage(signInError, 'login');
      toast.error(message);
      setIsSubmitting(false);
    }
  }

  return (
    <Button
      type="button"
      onClick={signInWithGoogle}
      disabled={isSubmitting}
      className={cn(
        'group w-full justify-center relative gap-2 bg-blue-500 hover:bg-blue-500/90 cursor-pointer rounded-sm py-5 text-white',
        className,
      )}
    >
      <div className="bg-white p-1 w-7.5 rounded-md absolute left-3">
        <img src="/google-icon.svg" width={50} height={50} alt="Google" />
      </div>
      <span className="font-light group-hover:font-medium transition-all ease-in-out duration-300">
        {isSubmitting ? 'Opening Google…' : 'Continue with Google'}
      </span>
    </Button>
  );
}
