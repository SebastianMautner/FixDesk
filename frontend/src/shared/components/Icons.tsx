type IconProps = {
  className?: string;
};

export function UsersIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3Z" />
      <path d="M8 11c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Z" />
      <path d="M8 13c-2.67 0-5 1.34-5 3v2h10v-2c0-1.66-2.33-3-5-3Z" />
      <path d="M16 13c-.7 0-1.37.09-2 .26 1.2.72 2 1.68 2 2.74v2h5v-2c0-1.66-2.33-3-5-3Z" />
    </svg>
  );
}

export function DeviceIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 2h10c1.1 0 2 .9 2 2v16c0 1.1-.9 2-2 2H7c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2Zm0 3v13h10V5H7Zm4 15h2v-1h-2v1Z" />
    </svg>
  );
}

export function ClipboardIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9 2h6c.55 0 1 .45 1 1v1h2c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2h2V3c0-.55.45-1 1-1Zm1 3h4V4h-4v1Zm1 12 6-6-1.4-1.4-4.6 4.6-2.1-2.1L7.5 13.5 11 17Z" />
    </svg>
  );
}