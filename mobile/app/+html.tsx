// app/+html.tsx
import { ScrollViewStyleReset } from 'expo-router/html';
import React from 'react';

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: responsiveBackground }} />
      </head>
      {/* FORCE THE BACKGROUND COLOR HERE */}
      <body style={{ backgroundColor: '#050505' }}>{children}</body>
    </html>
  );
}

const responsiveBackground = `
  body {
    background-color: #050505;
  }
  @media (prefers-color-scheme: dark) {
    body {
      background-color: #050505;
    }
  }
`;