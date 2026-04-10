interface InputProps {
  value: string;
  onChange: (value: string) => void;
  resetPage?: () => void;
  placeholder?: string;
  "aria-label"?: string;
}

export default function Input({ value, onChange, resetPage, placeholder, "aria-label": ariaLabel }: InputProps) {
  return (
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onChange={e => {
        onChange(e.target.value);
        resetPage?.();
      }}
      style={{
        border: "none", background: "transparent", outline: "none",
        fontSize: 13, color: "#374151", width: "100%",
        fontFamily: "'DM Sans', sans-serif",
      }}
    />
  );
}
