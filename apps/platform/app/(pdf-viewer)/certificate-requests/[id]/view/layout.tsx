import * as React from 'react';

export default function ViewerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#0b0f0e] text-zinc-100 antialiased selection:bg-[#004d40] selection:text-white print:min-h-0 print:bg-white print:text-black">
      {children}
    </div>
  );
}
