// Scene 1: Cantilevered Commercial Glass Atrium (Daylight)
import atriumSmAvif from '../assets/architecture/arch-commercial-atrium-sm.avif';
import atriumHdAvif from '../assets/architecture/arch-commercial-atrium-hd.avif';
import atrium2kAvif from '../assets/architecture/arch-commercial-atrium-2k.avif';
import atrium4kAvif from '../assets/architecture/arch-commercial-atrium-4k.avif';
import atriumSmWebp from '../assets/architecture/arch-commercial-atrium-sm.webp';
import atriumHdWebp from '../assets/architecture/arch-commercial-atrium-hd.webp';
import atrium2kWebp from '../assets/architecture/arch-commercial-atrium-2k.webp';
import atrium4kWebp from '../assets/architecture/arch-commercial-atrium-4k.webp';
import atriumSmJpg from '../assets/architecture/arch-commercial-atrium-sm.jpg';
import atriumHdJpg from '../assets/architecture/arch-commercial-atrium-hd.jpg';
import atrium2kJpg from '../assets/architecture/arch-commercial-atrium-2k.jpg';
import atrium4kJpg from '../assets/architecture/arch-commercial-atrium-4k.jpg';

// Scene 2: Sculptural Travertine & Glazed Courtyard Pavilion (Daylight)
import pavilionSmAvif from '../assets/architecture/arch-pavilion-residence-sm.avif';
import pavilionHdAvif from '../assets/architecture/arch-pavilion-residence-hd.avif';
import pavilion2kAvif from '../assets/architecture/arch-pavilion-residence-2k.avif';
import pavilion4kAvif from '../assets/architecture/arch-pavilion-residence-4k.avif';
import pavilionSmWebp from '../assets/architecture/arch-pavilion-residence-sm.webp';
import pavilionHdWebp from '../assets/architecture/arch-pavilion-residence-hd.webp';
import pavilion2kWebp from '../assets/architecture/arch-pavilion-residence-2k.webp';
import pavilion4kWebp from '../assets/architecture/arch-pavilion-residence-4k.webp';
import pavilionSmJpg from '../assets/architecture/arch-pavilion-residence-sm.jpg';
import pavilionHdJpg from '../assets/architecture/arch-pavilion-residence-hd.jpg';
import pavilion2kJpg from '../assets/architecture/arch-pavilion-residence-2k.jpg';
import pavilion4kJpg from '../assets/architecture/arch-pavilion-residence-4k.jpg';

// Scene 3: Diagrid Structural Steel & Curtain Wall Tower (Daylight)
import towerSmAvif from '../assets/architecture/arch-structural-tower-sm.avif';
import towerHdAvif from '../assets/architecture/arch-structural-tower-hd.avif';
import tower2kAvif from '../assets/architecture/arch-structural-tower-2k.avif';
import tower4kAvif from '../assets/architecture/arch-structural-tower-4k.avif';
import towerSmWebp from '../assets/architecture/arch-structural-tower-sm.webp';
import towerHdWebp from '../assets/architecture/arch-structural-tower-hd.webp';
import tower2kWebp from '../assets/architecture/arch-structural-tower-2k.webp';
import tower4kWebp from '../assets/architecture/arch-structural-tower-4k.webp';
import towerSmJpg from '../assets/architecture/arch-structural-tower-sm.jpg';
import towerHdJpg from '../assets/architecture/arch-structural-tower-hd.jpg';
import tower2kJpg from '../assets/architecture/arch-structural-tower-2k.jpg';
import tower4kJpg from '../assets/architecture/arch-structural-tower-4k.jpg';

export const ARCHITECTURAL_SCENES = Object.freeze([
  {
    id: 'commercial-atrium',
    code: 'NUA // ATRIUM-01',
    caption: 'Board-Formed Concrete & Timber Cantilever',
    elevation: 'ELEV +14.40M',
    avifSrcSet: `${atriumSmAvif} 760w, ${atriumHdAvif} 1440w, ${atrium2kAvif} 2560w, ${atrium4kAvif} 3840w`,
    webpSrcSet: `${atriumSmWebp} 760w, ${atriumHdWebp} 1440w, ${atrium2kWebp} 2560w, ${atrium4kWebp} 3840w`,
    jpegSrcSet: `${atriumSmJpg} 760w, ${atriumHdJpg} 1440w, ${atrium2kJpg} 2560w, ${atrium4kJpg} 3840w`,
    fallbackSrc: atrium2kJpg,
    alt: 'Modern commercial cantilevered building crafted with pale concrete, warm timber soffits, and clear glass curtain walls against a bright blue sky',
    objectPosition: '52% 45%',
    kenBurnsClass: 'nua-ken-burns-a',
  },
  {
    id: 'pavilion-residence',
    code: 'NUA // PAVILION-04',
    caption: 'Travertine Plinth & Glazed Courtyard',
    elevation: 'ELEV +08.20M',
    avifSrcSet: `${pavilionSmAvif} 760w, ${pavilionHdAvif} 1440w, ${pavilion2kAvif} 2560w, ${pavilion4kAvif} 3840w`,
    webpSrcSet: `${pavilionSmWebp} 760w, ${pavilionHdWebp} 1440w, ${pavilion2kWebp} 2560w, ${pavilion4kWebp} 3840w`,
    jpegSrcSet: `${pavilionSmJpg} 760w, ${pavilionHdJpg} 1440w, ${pavilion2kJpg} 2560w, ${pavilion4kJpg} 3840w`,
    fallbackSrc: pavilion2kJpg,
    alt: 'Sculptural travertine and board-formed concrete contemporary pavilion in daylight reflecting on clear architectural water',
    objectPosition: '50% 48%',
    kenBurnsClass: 'nua-ken-burns-b',
  },
  {
    id: 'structural-tower',
    code: 'NUA // CORE-09',
    caption: 'Precision Diagrid Steel & Curtain Wall',
    elevation: 'ELEV +42.80M',
    avifSrcSet: `${towerSmAvif} 760w, ${towerHdAvif} 1440w, ${tower2kAvif} 2560w, ${tower4kAvif} 3840w`,
    webpSrcSet: `${towerSmWebp} 760w, ${towerHdWebp} 1440w, ${tower2kWebp} 2560w, ${tower4kWebp} 3840w`,
    jpegSrcSet: `${towerSmJpg} 760w, ${towerHdJpg} 1440w, ${tower2kJpg} 2560w, ${tower4kJpg} 3840w`,
    fallbackSrc: tower2kJpg,
    alt: 'Modern commercial concrete pier and steel diagrid curtain wall tower gleaming under bright azure daytime sky',
    objectPosition: '50% 42%',
    kenBurnsClass: 'nua-ken-burns-a',
  },
]);
