import React from "react"
import type { Metadata } from "next"
import Script from "next/script"
import { BodyCustomCode, renderHeadCustomCode } from "@/lib/make-custom-code"
import {
  makeSiteSettings,
  sanitizeHtmlAttribute,
} from "@/lib/make-site-settings"
import "./styles.css"

const defaultTitle = "RAWFORM®️ — Not Made to Fit In"
const siteSettingsAny = makeSiteSettings as Record<string, any>

const title = siteSettingsAny?.title ?? defaultTitle
const description =
  siteSettingsAny?.description ??
  "RAWFORM®️ luxury streetwear. Explore Drop 01: The First Form."
const favicon = siteSettingsAny?.icons?.icon ?? "/favicon.svg"
const socialImage = siteSettingsAny?.openGraph?.image

const googleAnalyticsId = sanitizeHtmlAttribute(
  siteSettingsAny?.analytics?.googleAnalyticsId ??
    siteSettingsAny?.googleAnalyticsId,
)
const robotsIndex = siteSettingsAny?.robots?.index

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title,
  description,
  robots:
    robotsIndex === false
      ? { follow: false, index: false }
      : undefined,
  icons: favicon ? { icon: favicon } : undefined,
  openGraph: {
    title,
    description,
    images: socialImage ? [socialImage] : undefined,
  },
  twitter: socialImage
    ? {
        card: "summary_large_image",
        images: [socialImage],
      }
    : undefined,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const language = sanitizeHtmlAttribute(siteSettingsAny?.language) || "en"
  const addBypassLinks =
    siteSettingsAny?.accessibility?.addBypassLinks === true
  const customScripts = siteSettingsAny?.customScripts

  let headStartNode: React.ReactNode = null
  let headEndNode: React.ReactNode = null

  try {
    const headRenderer = renderHeadCustomCode as (...args: any[]) => any
    headStartNode =
      headRenderer.length === 0
        ? headRenderer()
        : headRenderer(customScripts?.headStart, "head-start")
    headEndNode =
      headRenderer.length === 0
        ? headRenderer()
        : headRenderer(customScripts?.headEnd, "head-end")
  } catch {
    headStartNode = null
    headEndNode = null
  }

  const BodyCustomCodeAny = BodyCustomCode as React.ComponentType<any>

  return (
    <html lang={language}>
      <head>
        {typeof headStartNode === "string" ? (
          <meta name="x-head-start" content={headStartNode} />
        ) : (
          headStartNode
        )}
        {typeof headEndNode === "string" ? (
          <meta name="x-head-end" content={headEndNode} />
        ) : (
          headEndNode
        )}
      </head>
      <body className="min-h-screen bg-ink text-paper antialiased">
        {customScripts?.bodyStart ? (
          <BodyCustomCodeAny html={customScripts.bodyStart} />
        ) : null}
        {addBypassLinks && (
          <a className="figma-bypass-link" href="#root">
            Skip to content
          </a>
        )}
        <div id="root" tabIndex={-1}>
          {children}
        </div>
        {googleAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="figma-google-analytics" strategy="afterInteractive">
              {`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(googleAnalyticsId)});
`}
            </Script>
          </>
        )}
        {customScripts?.bodyEnd ? (
          <BodyCustomCodeAny html={customScripts.bodyEnd} />
        ) : null}
      </body>
    </html>
  )
}
