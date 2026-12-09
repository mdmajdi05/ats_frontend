type BlobButtonProps = {
  label: string;
  href?: string;
  onClick?: () => void;
  ariaLabel?: string;
};

export default function BlobButton({ label, href, onClick, ariaLabel }: BlobButtonProps) {
  const content = (
    <svg
      viewBox="45 60 400 320"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', height: 'auto' }}
      aria-hidden="true"
    >
      <path
        fill="#4F46E5"
        d="M 90 210 C 90 180 90 150 90 150 C 150 150 180 150 180 150 C 180 150 300 150 300 150 C 300 150 330 150 390 150 C 390 150 390 180 390 210 C 390 240 390 270 390 270 C 330 270 300 270 300 270 C 300 270 180 270 180 270 C 180 270 150 270 90 270 C 90 270 90 240 90 210"
      />
      <text
        x="240"
        y="210"
        fill="#fff"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="36"
        fontFamily="inherit"
        fontWeight="800"
      >
        {label}
      </text>
    </svg>
  );

  const className = 'blob-btn-svg block focus:outline-none';
  const style = { textDecoration: 'none' };
  const aria = ariaLabel || label;

  return href ? (
    <a href={href} className={className} style={style} aria-label={aria}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={className} style={style} aria-label={aria}>
      {content}
    </button>
  );
}