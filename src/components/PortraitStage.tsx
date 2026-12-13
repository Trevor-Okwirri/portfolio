import { ChangeEvent, useState } from 'react';
import { safariMedia } from '../assets/safariMedia';
import { portfolioProfile } from '../data/portfolio';

interface PortraitStageProps {
  variant: 'hero' | 'editorial-banner' | 'byline';
  customPortraitUrl: string | null;
  onUploadPortrait: (dataUrl: string | null) => void;
}

export function PortraitStage({
  variant,
  customPortraitUrl,
  onUploadPortrait,
}: PortraitStageProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const { portrait } = portfolioProfile;

  const activeSrc =
    customPortraitUrl ??
    (variant === 'editorial-banner'
      ? safariMedia.trevorFieldPortrait
      : safariMedia.trevorHeroPortrait);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageFailed(false);
        onUploadPortrait(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  if (variant === 'byline') {
    return (
      <div className="flex items-center gap-3.5">
        {!imageFailed ? (
          <img
            src={customPortraitUrl ?? safariMedia.trevorHeroPortrait}
            alt={portrait.alt}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            style={{ objectPosition: portrait.focalPoint }}
            className="h-12 w-12 shrink-0 rounded-sm border border-[#181512]/25 object-cover"
          />
        ) : (
          <div
            aria-label="Trevor Okwirri author monogram"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-[#181512]/25 bg-[#181512] font-editorial text-base font-medium text-[#F2EDE2]"
          >
            TO
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-[#181512]">
            {portfolioProfile.name}
          </p>
          <p className="text-xs text-[#59554E]">
            Software Engineer · Data Systems &amp; Analytics
          </p>
        </div>
      </div>
    );
  }

  if (variant === 'editorial-banner') {
    const studioSrc = customPortraitUrl ?? activeSrc;
    return (
      <figure
        data-testid="field-portrait-stage"
        className="relative mx-auto w-full max-w-[460px] lg:ml-auto lg:mr-0 lg:max-w-[520px]"
      >
        <div className="relative aspect-[3/3.65] w-full overflow-hidden bg-[#F2EDE2] lg:aspect-auto lg:h-[min(82dvh,690px)]">
          {!imageFailed ? (
            <img
              src={studioSrc}
              alt={portrait.alt}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              style={{
                objectPosition: '50% 18%',
                WebkitMaskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 100%), linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 82%, rgba(0,0,0,0) 100%)',
                WebkitMaskComposite: 'source-in',
                maskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 100%), linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 82%, rgba(0,0,0,0) 100%)',
                maskComposite: 'intersect',
              }}
              className="h-full w-full object-cover brightness-[1.01] contrast-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#181512] font-editorial text-4xl text-[#F2EDE2]">
              TO
            </div>
          )}
        </div>

        {/* Pull-Quote Card anchored cleanly below portrait on mobile/tablet, flush lower-left beside torso on lg desktop */}
        <blockquote className="relative z-10 -mt-2 mb-8 w-full bg-[#16364D] px-5 py-4 shadow-[0_18px_40px_-14px_rgba(20,20,19,0.28)] sm:px-6 sm:py-5 md:mb-6 md:mt-3 lg:absolute lg:-left-20 lg:bottom-6 lg:mb-0 lg:mt-0 lg:w-[285px]">
          <p className="font-editorial text-[0.95rem] italic leading-[1.52] text-[#F8F5EE] lg:text-[1rem]">
            &ldquo;{portfolioProfile.centralStatement}&rdquo;
          </p>
        </blockquote>
      </figure>
    );
  }

  // Hero Portrait Composition: Borderless atmospheric portrait feathered organically into the dawn backdrop
  return (
    <figure
      data-testid="hero-portrait-stage"
      className="relative flex h-full flex-col justify-end md:min-h-[340px]"
    >
      <div
        className="relative mx-auto aspect-[1/1.02] w-full max-w-[250px] overflow-hidden sm:max-w-[310px] md:aspect-auto md:h-[370px] md:max-w-none lg:h-[clamp(330px,52dvh,500px)]"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 46% 45% at 50% 49%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.85) 64%, rgba(0,0,0,0.28) 82%, rgba(0,0,0,0) 96%)',
          maskImage:
            'radial-gradient(ellipse 46% 45% at 50% 49%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.85) 64%, rgba(0,0,0,0.28) 82%, rgba(0,0,0,0) 96%)',
        }}
      >
        {!imageFailed ? (
          <img
            src={activeSrc}
            alt={portrait.alt}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            style={{ objectPosition: '50% 16%' }}
            className="h-full w-full scale-[1.03] object-cover brightness-[0.98] contrast-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-editorial text-5xl text-[#F5F0E6]">
            TO
          </div>
        )}

        {/* Warm obsidian lower dissolve inside the feathered silhouette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0B09]/92 via-transparent to-transparent"
        />
      </div>

      <label className="sr-only">
        Upload custom portrait
        <input type="file" accept="image/*" onChange={handleFileChange} />
      </label>
    </figure>
  );
}
