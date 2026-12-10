// Símbolo da aplicação: dente em traço simples.
export function ToothIcon({ className = 'size-6', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <path d="M12 5.2C10.8 4.5 9.4 4 8 4 5.6 4 4 5.6 4 8.4c0 2.6 1 4 1.5 6.1.5 2.1.7 5.5 2.3 5.5 1.4 0 1.6-2.8 2.2-4 .4-.8 1-1.2 2-1.2s1.6.4 2 1.2c.6 1.2.8 4 2.2 4 1.6 0 1.8-3.4 2.3-5.5.5-2.1 1.5-3.5 1.5-6.1C20 5.6 18.4 4 16 4c-1.4 0-2.8.5-4 1.2Z" />
    </svg>
  );
}
