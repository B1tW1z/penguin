import wallpaperClassic from '../assets/penguin-wallpaper.svg'
import wallpaperAtlas from '../assets/wallpaper-atlas.svg'
import wallpaperLibrary from '../assets/wallpaper-library.svg'
import wallpaperNocturne from '../assets/wallpaper-nocturne.svg'

export const WALLPAPERS = [
  { id: 'classic', name: 'Classic Penguin', src: wallpaperClassic, accent: '#f26419' },
  { id: 'atlas', name: 'Literary Atlas', src: wallpaperAtlas, accent: '#7dd3fc' },
  { id: 'library', name: 'After Hours Library', src: wallpaperLibrary, accent: '#f59e0b' },
  { id: 'nocturne', name: 'Nocturne Stripes', src: wallpaperNocturne, accent: '#fb923c' },
]

export function getWallpaperById(id) {
  return WALLPAPERS.find((item) => item.id === id) || WALLPAPERS[0]
}
