import React, { useState, useEffect, useRef } from 'react';
import { SEARCH_ITEMS, SearchItem } from '../data/searchRegistry';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem: (item: SearchItem) => void;
}

const RECENT_SEARCHES_KEY = 'ultron_recent_searches';

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectItem,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsEndRef = useRef<HTMLDivElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load recent searches', e);
    }
  }, []);

  // Auto focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setSelectedIndex(0);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Handle keyboard shortcuts (Cmd+K / Ctrl+K & Esc & Arrows)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open trigger handled outside or via global listener
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filter search items
  const filteredItems = SEARCH_ITEMS.filter((item) => {
    // Category match
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'alerts' && item.category !== 'alert') return false;
      if (selectedCategory === 'media' && item.category !== 'media') return false;
      if (selectedCategory === 'tasks' && item.category !== 'task') return false;
      if (selectedCategory === 'devices' && item.category !== 'robot' && item.category !== 'point') return false;
      if (selectedCategory === 'commands' && item.category !== 'command') return false;
    }

    if (!query.trim()) return true;

    const q = query.toLowerCase().trim();
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q)) ||
      (item.robot && item.robot.toLowerCase().includes(q)) ||
      (item.location && item.location.toLowerCase().includes(q))
    );
  });

  // Reset selectedIndex when query or category changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, selectedCategory]);

  const saveRecentSearch = (term: string) => {
    if (!term.trim()) return;
    const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    try {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save recent search', e);
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  const handleSelect = (item: SearchItem) => {
    if (query.trim()) {
      saveRecentSearch(query.trim());
    }
    onSelectItem(item);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredItems.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  const getBadgeColorClasses = (badgeColor?: SearchItem['badgeColor']) => {
    switch (badgeColor) {
      case 'critical':
        return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30';
      case 'warning':
        return 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30';
      case 'info':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
      case 'success':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'primary':
        return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'alert':
        return '告警事件';
      case 'media':
        return '媒体数据';
      case 'task':
        return '巡检任务';
      case 'robot':
        return '机器设备';
      case 'point':
        return '巡检节点';
      case 'command':
        return '系统指令';
      default:
        return cat;
    }
  };

  const highlightMatch = (text: string, search: string) => {
    if (!search.trim()) return text;
    const parts = text.split(new RegExp(`(${search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === search.toLowerCase() ? (
            <mark key={i} className="bg-yellow-300 dark:bg-yellow-500/40 text-slate-900 dark:text-yellow-200 px-0.5 rounded font-semibold">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  const SUGGESTED_TAGS = ['热成像', '机器狗-01', '一键回桩', '冷却塔', '障碍物', '压缩机'];

  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center pt-12 md:pt-20 px-4 sm:px-6">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity animate-fade-in"
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative bg-white dark:bg-[#111827] rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col z-10 animate-fade-in max-h-[82vh]">
        {/* Top Search Input Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 bg-slate-50/80 dark:bg-slate-900/80 shrink-0">
          <span className="material-icons-outlined text-blue-500 dark:text-blue-400 text-2xl">search</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索机器人、告警、巡检任务、媒体文件或系统指令..."
            className="flex-1 bg-transparent text-slate-900 dark:text-white placeholder-slate-400 text-base sm:text-lg outline-none font-medium"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              title="清空"
            >
              <span className="material-icons-outlined text-lg">cancel</span>
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
            <span>ESC</span> 退出
          </div>
        </div>

        {/* Category Filters Bar */}
        <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/60 bg-white dark:bg-[#111827] flex items-center gap-2 overflow-x-auto dash-scroll shrink-0">
          {[
            { key: 'all', label: '全部', icon: 'grid_view' },
            { key: 'alerts', label: '告警事件', icon: 'error' },
            { key: 'media', label: '媒体档案', icon: 'perm_media' },
            { key: 'tasks', label: '巡检任务', icon: 'assignment' },
            { key: 'devices', label: '设备与节点', icon: 'smart_toy' },
            { key: 'commands', label: '快捷指令', icon: 'bolt' },
          ].map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.key
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="material-icons-outlined text-sm">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Suggestions / Recent Searches Banner (Only when input is empty) */}
        {!query && (
          <div className="px-5 py-3 bg-slate-50/50 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-800/40 shrink-0 flex flex-col gap-2">
            {recentSearches.length > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <span className="material-icons-outlined text-sm">history</span>
                  最近搜索
                </div>
                <button
                  onClick={clearRecentSearches}
                  className="text-[11px] text-slate-400 hover:text-red-500 transition-colors"
                >
                  清空历史
                </button>
              </div>
            )}

            {recentSearches.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term, i) => (
                  <button
                    key={i}
                    onClick={() => setQuery(term)}
                    className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-500 transition-colors shadow-sm flex items-center gap-1"
                  >
                    <span className="material-icons-outlined text-[12px] text-slate-400">north_west</span>
                    {term}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-400 font-medium whitespace-nowrap">热门推荐:</span>
              <div className="flex flex-wrap gap-1.5 overflow-x-auto dash-scroll">
                {SUGGESTED_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40 text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Search Results Area */}
        <div className="flex-1 overflow-y-auto p-3 dash-scroll space-y-1">
          {filteredItems.length > 0 ? (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`group p-3 rounded-xl border transition-all duration-150 cursor-pointer flex items-center gap-3.5 ${
                    isSelected
                      ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500/60 shadow-md translate-x-0.5'
                      : 'bg-white dark:bg-slate-900/60 border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {/* Category Icon */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                      item.category === 'alert'
                        ? 'bg-red-500/10 text-red-500'
                        : item.category === 'media'
                        ? 'bg-purple-500/10 text-purple-500'
                        : item.category === 'task'
                        ? 'bg-amber-500/10 text-amber-500'
                        : item.category === 'robot'
                        ? 'bg-emerald-500/10 text-emerald-500'
                        : item.category === 'command'
                        ? 'bg-blue-600 text-white shadow-blue-500/20'
                        : 'bg-blue-500/10 text-blue-500'
                    }`}
                  >
                    <span className="material-icons-outlined text-xl">{item.icon}</span>
                  </div>

                  {/* Main Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {highlightMatch(item.title, query)}
                      </h4>
                      {item.badge && (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${getBadgeColorClasses(
                            item.badgeColor
                          )}`}
                        >
                          {item.badge}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono ml-auto shrink-0">
                        {getCategoryLabel(item.category)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {highlightMatch(item.subtitle, query)}
                    </p>

                    {item.description && (
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 line-clamp-1 mt-0.5">
                        {highlightMatch(item.description, query)}
                      </p>
                    )}
                  </div>

                  {/* Right Action Hint */}
                  <div className="hidden sm:flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <span>前往</span>
                    <span className="material-icons-outlined text-sm">arrow_forward</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
                <span className="material-icons-outlined text-3xl">search_off</span>
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1">未找到匹配的结果</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                尝试输入其他关键词（如“机器狗”、“压缩机”、“热成像”或“回桩”），或切换上方的分类标签。
              </p>
            </div>
          )}
          <div ref={resultsEndRef} />
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 shrink-0">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[10px] shadow-sm">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[10px] shadow-sm">
                ↓
              </kbd>
              移动选择
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[10px] shadow-sm">
                ↵
              </kbd>
              打开目标
            </span>
          </div>
          <span className="font-mono text-[11px] text-blue-500">
            共 {filteredItems.length} 条数据
          </span>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchModal;
