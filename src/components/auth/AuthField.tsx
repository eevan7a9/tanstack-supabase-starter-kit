import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function AuthField({
  label,
  type,
  placeholder,
  value,
  onChange,
  className,
}: {
  label: string;
  type: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = label.toLowerCase().replaceAll(' ', '-');

  return (
    <div className={`space-y-2 ${className || ''}`}>
      <Label htmlFor={id} className="font-semibold text-(--sea-ink)">
        {label}
      </Label>
      <Input
        id={id}
        type={type}
        autoComplete={type === 'email' ? 'email' : 'new-password'}
        placeholder={placeholder}
        value={value}
        className="py-5"
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
