// Offline handover mode: the whole site and admin run on one computer with no
// internet. Turned on only by the offline package's start script. Never set
// this on Vercel.
export const isOfflineMode = () => process.env.ATA_OFFLINE_MODE === 'true'
export const isOfflineModeClient = process.env.NEXT_PUBLIC_ATA_OFFLINE_MODE === 'true'
