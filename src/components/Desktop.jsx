import { BarChart3, BookOpen, Folder, HardDrive, Network, Pencil, Search, Settings, Sparkles, Star, Sunrise, Zap } from 'lucide-react'
import Icon from './Icon'

const desktopIcons = [
  { id: 'welcome', label: 'Welcome.exe', icon: Sunrise, openTarget: { type: 'welcome' } },
  { id: 'c-drive', label: 'C: Drive', icon: HardDrive, openTarget: { type: 'folder', path: 'C:/' } },
  { id: 'books', label: 'Books.exe', icon: BookOpen, openTarget: { type: 'all-books' } },
  { id: 'shelf', label: 'My Shelf.exe', icon: Star, openTarget: { type: 'my-shelf' } },
  { id: 'reviews', label: 'Review Desk.exe', icon: Pencil, openTarget: { type: 'reviews' } },
  { id: 'explorer', label: 'Explorer.exe', icon: Folder, openTarget: { type: 'explorer' } },
  { id: 'graph', label: 'Graph View.exe', icon: Network, openTarget: { type: 'graph' } },
  { id: 'insights', label: 'Insights.exe', icon: BarChart3, openTarget: { type: 'insights' } },
  { id: 'authors', label: 'Authors', icon: Folder, openTarget: { type: 'authors' } },
  { id: 'search', label: 'Search.exe', icon: Search, openTarget: { type: 'search' } },
  { id: 'daily', label: 'DailyIssue.exe', icon: Sparkles, openTarget: { type: 'daily' } },
  { id: 'settings', label: 'Settings.exe', icon: Settings, openTarget: { type: 'settings' } },
  { id: 'random', label: 'Randomizer.exe', icon: Zap, openTarget: { type: 'random' } },
]

export default function Desktop({ onOpenTarget, onContextMenu }) {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 pointer-events-auto" onContextMenu={(e) => onContextMenu(e, { scope: 'desktop' })} />
      <div className="pointer-events-auto absolute left-4 top-4 grid w-[332px] grid-cols-3 gap-x-2 gap-y-2">
        {desktopIcons.map((entry, idx) => (
          <Icon
            key={entry.id}
            label={entry.label}
            tooltip={entry.label}
            icon={entry.icon}
            delay={idx}
            onOpen={() => onOpenTarget(entry.openTarget)}
            onContextMenu={(e) => onContextMenu(e, { scope: 'desktop-icon', icon: entry })}
          />
        ))}
      </div>
    </div>
  )
}
