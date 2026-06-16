interface MobileTabBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TABS = [
  { key: 'watchlist', label: '自选', icon: '*' },
  { key: 'market', label: '行情', icon: '#' },
  { key: 'trade', label: '交易', icon: '$' },
  { key: 'news', label: '资讯', icon: '=' },
];

export function MobileTabBar({ activeTab, onTabChange }: MobileTabBarProps) {
  return (
    <nav className="lg:hidden h-14 flex items-center bg-white dark:bg-card-dark border-t border-gray-200 dark:border-gray-700 shrink-0">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onTabChange(tab.key)}
          className={`flex-1 flex flex-col items-center justify-center text-xs gap-0.5 ${
            activeTab === tab.key ? 'text-brand' : 'text-text-muted'
          }`}
        >
          <span className="text-lg">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
