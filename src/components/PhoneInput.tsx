import { useState } from 'react';

export const COUNTRY_CODES = [
  { code: '+91', label: 'India' },
  { code: '+1', label: 'USA / Canada' },
  { code: '+44', label: 'United Kingdom' },
  { code: '+61', label: 'Australia' },
  { code: '+971', label: 'UAE' },
  { code: '+966', label: 'Saudi Arabia' },
  { code: '+974', label: 'Qatar' },
  { code: '+65', label: 'Singapore' },
  { code: '+60', label: 'Malaysia' },
  { code: '+49', label: 'Germany' },
  { code: '+33', label: 'France' },
  { code: '+31', label: 'Netherlands' },
  { code: '+81', label: 'Japan' },
  { code: '+86', label: 'China' },
  { code: '+977', label: 'Nepal' },
  { code: '+880', label: 'Bangladesh' },
  { code: '+94', label: 'Sri Lanka' },
  { code: '+27', label: 'South Africa' },
];

// Longest codes first so "+971" is not read as "+9…"
const SORTED_CODES = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);

function splitValue(value: string) {
  const v = value.trim();
  const match = SORTED_CODES.find((c) => v.startsWith(c.code));
  return match
    ? { code: match.code, number: v.slice(match.code.length).trim() }
    : { code: '+91', number: v };
}

type Props = {
  id: string;
  name?: string;
  value: string;
  onChange: (fullNumber: string) => void;
  required?: boolean;
  placeholder?: string;
  className: string;
};

export default function PhoneInput({
  id,
  name,
  value,
  onChange,
  required,
  placeholder = '98765 43210',
  className,
}: Props) {
  const initial = splitValue(value);
  const [code, setCode] = useState(initial.code);
  const number = splitValue(value).number;

  const emit = (nextCode: string, nextNumber: string) =>
    onChange(nextNumber.trim() ? `${nextCode} ${nextNumber.trim()}` : '');

  return (
    <div className="flex gap-2">
      <select
        aria-label="Country code"
        value={code}
        onChange={(e) => {
          setCode(e.target.value);
          emit(e.target.value, number);
        }}
        className={`${className} !w-[96px] shrink-0 !px-2 cursor-pointer`}
      >
        {COUNTRY_CODES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} {c.label}
          </option>
        ))}
      </select>
      <input
        id={id}
        name={name}
        type="tel"
        required={required}
        maxLength={15}
        autoComplete="tel-national"
        inputMode="tel"
        value={number}
        onChange={(e) => emit(code, e.target.value.replace(/[^\d\s-]/g, ''))}
        placeholder={placeholder}
        className={`${className} min-w-0 flex-1`}
      />
    </div>
  );
}
