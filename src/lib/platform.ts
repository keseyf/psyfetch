import type { IconType } from 'react-icons'
import { FaInstagram, FaTiktok, FaXTwitter, FaYoutube } from 'react-icons/fa6'

export const PLATFORMS: { id: string; name: string; icon: IconType; hosts: string[] }[] = [
  { id: 'tiktok', name: 'TikTok', icon: FaTiktok, hosts: ['tiktok.com', 'www.tiktok.com', 'm.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'] },
  { id: 'youtube', name: 'YouTube', icon: FaYoutube, hosts: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'] },
  { id: 'instagram', name: 'Instagram', icon: FaInstagram, hosts: ['instagram.com', 'www.instagram.com'] },
  { id: 'x', name: 'X', icon: FaXTwitter, hosts: ['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com'] },
]

/** Só para a interface. A validação que vale é a do servidor. */
export function detectPlatform(value: string) {
  try {
    const url = new URL(value.trim())
    if (!['http:', 'https:'].includes(url.protocol)) return undefined
    return PLATFORMS.find((p) => p.hosts.includes(url.hostname))
  } catch {
    return undefined
  }
}
