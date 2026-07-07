import type React from "react"
import { Inter } from "next/font/google"
// @ts-ignore: Allow side-effect import of global CSS without type declarations
import "./globals.css"
import { ThemeProvider } from "../components/providers/theme-provider"
import { ReduxProvider } from "../components/providers/redux-provider"

import { SocketProvider } from "@/contexts/SocketContext";

import { ChatProvider } from "@/contexts/ChatContext";

import { Toaster } from "@/components/ui/toaster"
// import { Toaster as HotToaster } from "react-hot-toast"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import NextTopLoader from "nextjs-toploader";
const inter = Inter({ subsets: ["latin"] })

// export const metadata: Metadata = {
//   title: "HealthSche - Đặt lịch khám bệnh trực tuyến",
//   description: "Hệ thống đặt lịch khám bệnh trực tuyến hiện đại và tiện lợi",
// }

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={inter.className}>
        <NextTopLoader
          color="#29d"
          initialPosition={0.08}
          crawlSpeed={200}
          height={4}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #29d, 0 0 5px #29d"
        />
        <ReduxProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <SocketProvider>
              <ChatProvider>
                {children} {/* Tất cả nội dung sẽ được đặt vào đây */}
                {/* <NotificationProvider> */}
                <Toaster />
              </ChatProvider>
              {/* <HotToaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: 'var(--background)',
                    color: 'var(--foreground)',
                    border: '1px solid var(--border)',
                  },
                }}
              /> */}
              <SonnerToaster 
                position="top-center"
                richColors
                closeButton
                expand={true}
              />
            </SocketProvider>
          </ThemeProvider>
          {/* </NotificationProvider> */}
        </ReduxProvider>
      </body>
    </html>
  )
}
