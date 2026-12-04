import userData from '@/utils/data';
import { buttonPrimary } from '@/utils/buttons';

// The PDF is a static file in public/, so a plain <a>.
export default function CvDownload() {
  return (
    <a
      href={userData.resumeUrl}
      download='Jaival_Saija_CV.pdf'
      className={buttonPrimary}
    >
      Download PDF
    </a>
  );
}
