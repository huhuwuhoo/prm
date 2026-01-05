// app/layout.tsx
import './globals.css';

export const metadata = {
  title: 'Praem Protocol',
  description: 'Praem Protocol 测试面板',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
