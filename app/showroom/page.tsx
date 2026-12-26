import type { Metadata, Viewport } from 'next'
import Showroom from '@/components/showroom/Showroom'
import '../../styles/showroom.css'

export const metadata: Metadata = {
  title: 'Amanuel Travel — Showroom',
  description: 'Eritrea tours and live deals from Amanuel Travel Agency in Asmara. Text, call or WhatsApp us directly.',
  manifest: '/showroom.webmanifest',
  appleWebApp: { capable: true, title: 'Amanuel Travel', statusBarStyle: 'black-translucent' },
  icons: { apple: '/showroom/apple-touch-icon.png' },
}

export const viewport: Viewport = {
  themeColor: '#14100e',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function ShowroomPage() {
  return <Showroom />
}
