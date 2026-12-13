interface ToolLogoProps {
  logoId: string;
  className?: string;
}

export function ToolLogo({ logoId, className = 'h-6 w-6' }: ToolLogoProps) {
  switch (logoId) {
    case 'python':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 3C8.5 3 8.8 4.6 8.8 4.6V6.9H12.2V7.7H6.5C4.6 7.7 3 9 3 11.7C3 14.4 4.3 15.6 6.1 15.6H7.8V13.4C7.8 11.5 9.3 10 11.2 10H14.6C15.9 10 17 8.9 17 7.6V5.1C17 3.8 15.4 3 12 3Z"
            fill="#4B8BBE"
          />
          <circle cx="10.2" cy="5.2" r="0.8" fill="#090B0E" />
          <path
            d="M12 21C15.5 21 15.2 19.4 15.2 19.4V17.1H11.8V16.3H17.5C19.4 16.3 21 15 21 12.3C21 9.6 19.7 8.4 17.9 8.4H16.2V10.6C16.2 12.5 14.7 14 12.8 14H9.4C8.1 14 7 15.1 7 16.4V18.9C7 20.2 8.6 21 12 21Z"
            fill="#FFD43B"
          />
          <circle cx="13.8" cy="18.8" r="0.8" fill="#090B0E" />
        </svg>
      );

    case 'laravel':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4 6.5L8.5 4L13 6.5V12.5L17.5 10L21 12V16.8L13 21L4 16.2V6.5Z"
            stroke="#FF3D2E"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M8.5 4V14.2L13 16.7V12.5" stroke="#FF3D2E" strokeWidth="1.4" />
          <path d="M13 12.5L21 12" stroke="#FF3D2E" strokeWidth="1.3" />
        </svg>
      );

    case 'postgres':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="12" cy="6.5" rx="7" ry="3" stroke="#4FA3D1" strokeWidth="1.6" />
          <path
            d="M5 6.5V17.5C5 19.2 8.1 20.5 12 20.5C15.9 20.5 19 19.2 19 17.5V6.5"
            stroke="#4FA3D1"
            strokeWidth="1.6"
          />
          <path
            d="M5 12C5 13.7 8.1 15 12 15C15.9 15 19 13.7 19 12"
            stroke="#4FA3D1"
            strokeWidth="1.4"
          />
        </svg>
      );

    case 'postgis':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="11" r="7" stroke="#5CB8A2" strokeWidth="1.6" />
          <path
            d="M12 4C9.8 6.5 9.8 15.5 12 18C14.2 15.5 14.2 6.5 12 4Z"
            stroke="#5CB8A2"
            strokeWidth="1.3"
          />
          <path d="M5.5 11H18.5" stroke="#5CB8A2" strokeWidth="1.3" />
          <circle cx="16.5" cy="16.5" r="2.5" fill="#090B0E" stroke="#E08A3C" strokeWidth="1.5" />
        </svg>
      );

    case 'vue':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M3 5H7.2L12 13.2L16.8 5H21L12 20.2L3 5Z" fill="#41B883" />
          <path d="M7.2 5H10.1L12 8.3L13.9 5H16.8L12 13.2L7.2 5Z" fill="#35495E" />
        </svg>
      );

    case 'flutter':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M13.5 3L4.5 12L7.3 14.8L19 3H13.5Z" fill="#54C5F8" />
          <path d="M13.6 11.4L8.8 16.2L13.6 21H19L14.2 16.2L19 11.4H13.6Z" fill="#29B6F6" />
          <path d="M8.8 16.2L11.5 13.5L14.2 16.2L11.5 18.9L8.8 16.2Z" fill="#01579B" />
        </svg>
      );

    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="2.5" fill="#3178C6" />
          <path
            d="M7.5 11.5H12.5M10 11.5V17.5M14.3 16.8C14.8 17.3 15.6 17.6 16.4 17.6C17.4 17.6 18 17.1 18 16.3C18 15.5 17.3 15.2 16.2 14.8C15.1 14.4 14.5 13.9 14.5 13C14.5 12 15.3 11.3 16.4 11.3C17.1 11.3 17.7 11.5 18.1 11.8"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 2.8L20 7.4V16.6L12 21.2L4 16.6V7.4L12 2.8Z"
            stroke="#68A063"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 14.8V9.2L14.5 14.8V9.2"
            stroke="#68A063"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'react':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="2" fill="#61DAFB" />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="#61DAFB" strokeWidth="1.3" />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            transform="rotate(60 12 12)"
            stroke="#61DAFB"
            strokeWidth="1.3"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            transform="rotate(120 12 12)"
            stroke="#61DAFB"
            strokeWidth="1.3"
          />
        </svg>
      );

    case 'redis':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M4 15.5L12 19.2L20 15.5L12 11.8L4 15.5Z" fill="#B71C1C" />
          <path d="M4 12L12 15.7L20 12L12 8.3L4 12Z" fill="#D32F2F" />
          <path d="M4 8.5L12 12.2L20 8.5L12 4.8L4 8.5Z" fill="#EF5350" />
        </svg>
      );

    case 'typesense':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="10.5" cy="10.5" r="6" stroke="#E08A3C" strokeWidth="1.7" />
          <path d="M15 15L20 20" stroke="#E08A3C" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M8.5 10.5H12.5M10.5 8.5V12.5" stroke="#F4F1EA" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'datamodel':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="8.5" y="3.5" width="7" height="4.5" rx="1" stroke="#E08A3C" strokeWidth="1.5" />
          <rect x="3" y="15.5" width="7" height="4.5" rx="1" stroke="#9EA6B2" strokeWidth="1.5" />
          <rect x="14" y="15.5" width="7" height="4.5" rx="1" stroke="#9EA6B2" strokeWidth="1.5" />
          <path d="M12 8V12M6.5 15.5V12H17.5V15.5" stroke="#E08A3C" strokeWidth="1.4" />
        </svg>
      );

    case 'pandas':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="6" y="4" width="2.6" height="6" rx="0.6" fill="#E08A3C" />
          <rect x="6" y="12" width="2.6" height="8" rx="0.6" fill="#F4F1EA" />
          <rect x="10.7" y="4" width="2.6" height="11" rx="0.6" fill="#4FA3D1" />
          <rect x="15.4" y="9" width="2.6" height="11" rx="0.6" fill="#F4F1EA" />
          <rect x="15.4" y="4" width="2.6" height="3.2" rx="0.6" fill="#FFD43B" />
        </svg>
      );

    case 'sql':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="1.8" stroke="#68B5E8" strokeWidth="1.6" />
          <path d="M3.5 9.5H20.5M9.5 9.5V19.5" stroke="#68B5E8" strokeWidth="1.4" />
          <path d="M12.5 13H17.5M12.5 16H16" stroke="#E08A3C" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'etl':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="5.5" cy="7" r="2.2" stroke="#9EA6B2" strokeWidth="1.6" />
          <circle cx="5.5" cy="17" r="2.2" stroke="#9EA6B2" strokeWidth="1.6" />
          <rect x="10.5" y="9.5" width="4" height="5" rx="0.8" fill="#E08A3C" />
          <circle cx="19" cy="12" r="2.5" stroke="#5CB8A2" strokeWidth="1.7" />
          <path d="M7.6 8L10.5 11M7.6 16L10.5 13M14.5 12H16.5" stroke="#F4F1EA" strokeWidth="1.4" />
        </svg>
      );

    case 'quality':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 3L19 6V11.8C19 16.2 16 19.6 12 21C8 19.6 5 16.2 5 11.8V6L12 3Z"
            stroke="#5CB8A2"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M9 12.2L11 14.2L15.5 9.5"
            stroke="#5CB8A2"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'dbt':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 4L16 8L12 12L8 8L12 4ZM4 12L8 16L4 20M20 12L16 16L20 20M8 16H16"
            stroke="#FF694B"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="8" r="1.4" fill="#FF694B" />
        </svg>
      );

    case 'airflow':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 12C12 7.5 15.5 4 19 4C19 7.5 16.5 12 12 12ZM12 12C16.5 12 20 15.5 20 19C16.5 19 12 16.5 12 12ZM12 12C12 16.5 8.5 20 5 20C5 16.5 7.5 12 12 12ZM12 12C7.5 12 4 8.5 4 5C7.5 5 12 7.5 12 12Z"
            fill="#00C7B7"
            fillOpacity="0.88"
          />
          <circle cx="12" cy="12" r="1.8" fill="#090B0E" />
        </svg>
      );

    case 'spark':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 3L14.3 9.2L20.8 9.2L15.6 13.1L17.5 19.6L12 15.7L6.5 19.6L8.4 13.1L3.2 9.2L9.7 9.2L12 3Z"
            stroke="#E25A1C"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'powerbi':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="5" y="13" width="3.5" height="7" rx="0.8" fill="#E6AD10" />
          <rect x="10.2" y="9" width="3.5" height="11" rx="0.8" fill="#F2C811" />
          <rect x="15.4" y="4.5" width="3.5" height="15.5" rx="0.8" fill="#F9E04C" />
        </svg>
      );

    case 'stats':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M3 18C6 18 7.5 6 12 6C16.5 6 18 18 21 18"
            stroke="#E08A3C"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M3 19.5H21M12 6V19.5" stroke="#646C78" strokeWidth="1.2" strokeDasharray="2 2" />
        </svg>
      );

    case 'eda':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M4 4V19.5H20" stroke="#9EA6B2" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="8" cy="14" r="1.5" fill="#4FA3D1" />
          <circle cx="11.5" cy="11" r="1.5" fill="#4FA3D1" />
          <circle cx="14.5" cy="12.5" r="1.5" fill="#E08A3C" />
          <circle cx="18" cy="7.5" r="1.5" fill="#5CB8A2" />
        </svg>
      );

    case 'sklearn':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="11" cy="12" r="7" stroke="#F89939" strokeWidth="1.7" />
          <ellipse cx="14.5" cy="12" rx="5.5" ry="3.8" fill="#3499CD" fillOpacity="0.85" />
        </svg>
      );

    case 'eval':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M4 18.5C7.5 11.5 11.5 6.5 19.5 5.5" stroke="#5CB8A2" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M4 18.5L19.5 5.5" stroke="#646C78" strokeWidth="1.2" strokeDasharray="3 3" />
          <path d="M4 4V19H20" stroke="#9EA6B2" strokeWidth="1.4" />
        </svg>
      );

    case 'fastapi':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="8.5" stroke="#009688" strokeWidth="1.7" />
          <path d="M13 6.5L8.5 13H12L11 17.5L15.5 11H12L13 6.5Z" fill="#009688" />
        </svg>
      );

    case 'docker':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="6" y="10" width="3" height="2.6" fill="#2496ED" />
          <rect x="9.6" y="10" width="3" height="2.6" fill="#2496ED" />
          <rect x="13.2" y="10" width="3" height="2.6" fill="#2496ED" />
          <rect x="9.6" y="6.8" width="3" height="2.6" fill="#2496ED" />
          <path
            d="M3.5 13.5H19.5C19.5 16.8 16.5 19 11.5 19C6.8 19 4 16.8 3.5 13.5Z"
            stroke="#2496ED"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'linux':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke="#9EA6B2" strokeWidth="1.5" />
          <path d="M7.5 10L10.5 12.5L7.5 15M12.5 15H16.5" stroke="#E08A3C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'aws':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M7 15.5C5.2 15.5 4 14.3 4 12.6C4 11.1 5 9.9 6.4 9.7C7 7.2 9.2 5.5 11.8 5.5C14.7 5.5 17 7.6 17.3 10.3C18.9 10.6 20 11.9 20 13.5C20 15.2 18.6 16.5 16.8 16.5"
            stroke="#FF9900"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M6.5 18C9.8 19.8 14.2 19.8 17.5 18" stroke="#0078D4" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'terraform':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M4 5L9.5 8.1V14.3L4 11.2V5Z" fill="#7B42BC" />
          <path d="M10.5 8.6L16 11.7V17.9L10.5 14.8V8.6Z" fill="#7B42BC" />
          <path d="M10.5 15.8L16 18.9V22L10.5 18.9V15.8Z" fill="#5C4EE5" />
          <path d="M17 11.7L21 9.4V15.6L17 17.9V11.7Z" fill="#5C4EE5" />
        </svg>
      );

    case 'mlflow':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="8.5" stroke="#0194E2" strokeWidth="1.7" />
          <path
            d="M7.5 14.5C9 10.5 11.5 9.2 13 12.2C14.2 14.5 15.6 13.5 17 9.5"
            stroke="#4CC3FF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="17" cy="9.5" r="1.4" fill="#0194E2" />
        </svg>
      );

    case 'tensorflow':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M12 3.2L20 7.7V11.3L14 8V20.5L12 21.6V3.2Z" fill="#FF6F00" />
          <path d="M12 3.2L4 7.7V11.3L10 8V20.5L12 21.6V3.2Z" fill="#FFA800" />
          <path d="M14 11.8L17.4 13.7V16.6L14 14.7V11.8Z" fill="#FF6F00" />
        </svg>
      );

    case 'pytorch':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M16.2 7.8C18.6 10.2 18.6 14.2 16.2 16.6C13.8 19 9.9 19 7.5 16.6C5.1 14.2 5.1 10.2 7.5 7.8L12 3.3V6.9"
            stroke="#EE4C2C"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="15.2" cy="6.6" r="1.5" fill="#EE4C2C" />
        </svg>
      );

    case 'kafka':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="10.5" cy="12" r="2.7" stroke="#F4F1EA" strokeWidth="1.6" />
          <circle cx="10.5" cy="5" r="1.8" stroke="#E08A3C" strokeWidth="1.5" />
          <circle cx="10.5" cy="19" r="1.8" stroke="#E08A3C" strokeWidth="1.5" />
          <circle cx="17.5" cy="8.2" r="1.8" stroke="#F4F1EA" strokeWidth="1.5" />
          <circle cx="17.5" cy="15.8" r="1.8" stroke="#F4F1EA" strokeWidth="1.5" />
          <path
            d="M10.5 6.8V9.3M10.5 14.7V17.2M12.9 10.7L15.9 9.1M12.9 13.3L15.9 14.9"
            stroke="#9EA6B2"
            strokeWidth="1.4"
          />
        </svg>
      );

    case 'excel':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="7" y="4" width="13.5" height="16" rx="1.6" fill="#185C37" />
          <path d="M13.5 4H20.5V20H13.5V4Z" fill="#21A366" fillOpacity="0.85" />
          <path d="M13.5 9.3H20.5M13.5 14.6H20.5" stroke="#107C41" strokeWidth="1.2" />
          <rect x="3.5" y="7.2" width="9.6" height="9.6" rx="1.4" fill="#107C41" />
          <path
            d="M6.4 9.7L10.2 14.3M10.2 9.7L6.4 14.3"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'databricks':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 4L20 8.3L12 12.6L4 8.3L12 4Z"
            stroke="#FF3621"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M4 12.2L12 16.5L20 12.2"
            stroke="#FF3621"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 16L12 20.3L20 16"
            stroke="#FF6B57"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'php':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="12" cy="12" rx="9" ry="5.5" stroke="#8892BF" strokeWidth="1.6" />
          <path
            d="M7.5 14V10H9.4C10.3 10 10.8 10.5 10.8 11.3C10.8 12.1 10.3 12.6 9.4 12.6H7.5M12 9V14M12 11.2H14V14M15.4 14V10H17.2C18 10 18.5 10.5 18.5 11.3C18.5 12.1 18 12.6 17.2 12.6H15.4"
            stroke="#C7D2FE"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'minio':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M5 17.5L12 4.5L19 17.5" stroke="#C72E49" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8.2 17.5L12 10.2L15.8 17.5" stroke="#E08A3C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="4.5" r="1.4" fill="#F4F1EA" />
        </svg>
      );

    case 'git':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="7" cy="6.5" r="2.1" stroke="#F05032" strokeWidth="1.6" />
          <circle cx="7" cy="17.5" r="2.1" stroke="#F05032" strokeWidth="1.6" />
          <circle cx="17" cy="10.5" r="2.1" stroke="#E08A3C" strokeWidth="1.6" />
          <path d="M7 8.6V15.4M9.1 7.3L14.9 9.7" stroke="#F4F1EA" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'kubernetes':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="12,3 19.5,7.4 19.5,16.6 12,21 4.5,16.6 4.5,7.4"
            stroke="#326CE5"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.8" stroke="#60A5FA" strokeWidth="1.4" />
          <path
            d="M12 5.2V9.2M12 14.8V18.8M6.2 8.7L9.6 10.7M14.4 13.3L17.8 15.3M17.8 8.7L14.4 10.7M9.6 13.3L6.2 15.3"
            stroke="#60A5FA"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'superset':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4.5 14.5C4.5 11.5 6.8 9.2 9.8 9.2C12 9.2 13 11.5 14.2 11.5C15.6 11.5 16.5 9.2 18.8 9.2"
            stroke="#20A7C9"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M4.5 17.5H19.5M8 6.5H16"
            stroke="#E08A3C"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="2.4" fill="#F7DF1E" />
          <path
            d="M11 10.5V15.4C11 16.5 10.4 17.2 9.3 17.2C8.6 17.2 8.1 16.9 7.8 16.4M13.5 16.2C14 16.8 14.8 17.2 15.7 17.2C16.7 17.2 17.4 16.7 17.4 15.8C17.4 15 16.8 14.6 15.6 14.1C14.5 13.7 13.9 13.2 13.9 12.2C13.9 11.3 14.6 10.6 15.7 10.6C16.4 10.6 17 10.9 17.3 11.3"
            stroke="#141413"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'company-gdg':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#141820" stroke="#2D3542" strokeWidth="1" />
          {/* Left chevron (<): red top arm, blue bottom arm */}
          <path d="M10.4 7.8L6.2 12" stroke="#EA4335" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M6.2 12L10.4 16.2" stroke="#4285F4" strokeWidth="2.3" strokeLinecap="round" />
          {/* Right chevron (>): green top arm, amber bottom arm */}
          <path d="M13.6 7.8L17.8 12" stroke="#34A853" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M17.8 12L13.6 16.2" stroke="#FBBC05" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    case 'company-upwork':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#101812" stroke="#14A800" strokeWidth="1.2" />
          <path
            d="M5.6 9.2V13.1C5.6 14.5 6.6 15.5 8 15.5C9.4 15.5 10.4 14.5 10.4 13.1V9.2"
            stroke="#F4F1EA"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M12.6 17.4V12.2C12.6 10.5 13.9 9.2 15.5 9.2C17.1 9.2 18.4 10.5 18.4 12.2C18.4 13.9 17.1 15.2 15.5 15.2C14.4 15.2 13.4 14.6 12.9 13.8"
            stroke="#14A800"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'company-camdell':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="8" height="8" rx="1.6" stroke="#E08A3C" strokeWidth="1.6" />
          <rect x="13" y="3" width="8" height="8" rx="1.6" stroke="#F4F1EA" strokeWidth="1.4" strokeOpacity="0.85" />
          <rect x="3" y="13" width="8" height="8" rx="1.6" stroke="#F4F1EA" strokeWidth="1.4" strokeOpacity="0.85" />
          <rect x="13" y="13" width="8" height="8" rx="1.6" fill="#E08A3C" fillOpacity="0.22" stroke="#E08A3C" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="2.2" fill="#E08A3C" />
        </svg>
      );

    case 'company-zomit':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#0D9488" />
          <path
            d="M7.6 8.2H16.4L7.8 15.8H16.4"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16.4" cy="8.2" r="1.2" fill="#CCFBF1" />
        </svg>
      );

    case 'company-wipeduck':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#DCE3EC" />
          <rect x="6" y="12.5" width="6.2" height="7" fill="#4A5F78" />
          <rect x="12.2" y="6.2" width="5.8" height="13.3" fill="#7D94B0" />
          <rect x="6" y="12.5" width="3" height="7" fill="#374A61" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="8" stroke="#E08A3C" strokeWidth="1.5" />
          <path d="M8 12H10.5L12 8.5L13.5 15L15 12H16.5" stroke="#F4F1EA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
