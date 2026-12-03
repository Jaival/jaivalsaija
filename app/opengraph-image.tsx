import { ImageResponse } from 'next/og';
import userData from '@/utils/data';
import { ogColor, ogFonts, ogHost } from '@/utils/og';

export const alt = `${userData.name} | ${userData.designation}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The site's dark theme, flat: name and role in Atkinson, the host in Obel
// Mono under a rule, the one accent on the role.
export default async function Image() {
  const { name, designation } = userData;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: 80,
        backgroundColor: ogColor.background,
        color: ogColor.foreground,
        fontFamily: 'Atkinson',
      }}
    >
      <div
        style={{
          display: 'flex',
          fontSize: 96,
          fontWeight: 700,
          letterSpacing: -2,
          lineHeight: 1,
        }}
      >
        {name}
      </div>
      <div
        style={{
          display: 'flex',
          marginTop: 24,
          fontSize: 40,
          color: ogColor.primary,
        }}
      >
        {designation}
      </div>
      <div
        style={{
          display: 'flex',
          marginTop: 64,
          paddingTop: 28,
          borderTop: `2px solid ${ogColor.border}`,
          fontFamily: 'Obel Mono',
          fontSize: 28,
          color: ogColor.muted,
        }}
      >
        {ogHost}
      </div>
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
