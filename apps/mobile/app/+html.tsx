import { ScrollViewStyleReset } from 'expo-router/html';
import { colorsLight } from '@otterly/design-system';

// This file is web-only and used to configure the root HTML for every
// web page during static rendering.
// The contents of this function only run in Node.js environments and
// do not have access to the DOM or browser APIs.
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />

        {/* 
          Disable body scrolling on web. This makes ScrollView components work closer to how they do on native. 
          However, body scrolling is often nice to have for mobile web. If you want to enable it, remove this line.
        */}
        <ScrollViewStyleReset />

        {/* Raw CSS escape-hatch so the shell paints the brand background before the app mounts. */}
        <style dangerouslySetInnerHTML={{ __html: shellBackground }} />
        {/* Add any additional <head> elements that you want globally available on web... */}
      </head>
      <body>{children}</body>
    </html>
  );
}

// The app repaints over <body> once the manual theme loads (DESIGN.md: theme
// is a manual toggle, never system-following), so the shell only needs the
// light background to avoid a white-to-brand flicker.
const shellBackground = `
body {
  background-color: ${colorsLight.background};
}`;
