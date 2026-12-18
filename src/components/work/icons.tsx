/* Small stroke icons shared by the gallery and the preview. */

type IconProps = { size?: number };

function Svg({ size = 18, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const ExternalIcon = (props: IconProps) => (
  <Svg size={14} {...props}>
    <path d="M7 17 17 7M9 7h8v8" />
  </Svg>
);

export const CloseIcon = (props: IconProps) => (
  <Svg size={22} {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);

export const PrevIcon = (props: IconProps) => (
  <Svg size={22} {...props}>
    <path d="M15 5l-7 7 7 7" />
  </Svg>
);

export const NextIcon = (props: IconProps) => (
  <Svg size={22} {...props}>
    <path d="M9 5l7 7-7 7" />
  </Svg>
);

export const ZoomInIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5" />
  </Svg>
);

export const ZoomOutIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5M8.5 11h5" />
  </Svg>
);
