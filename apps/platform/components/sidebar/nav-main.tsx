'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconChevronRight, IconSearch, IconX } from '@tabler/icons-react';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';

export interface NavItem {
  title: string;
  url?: string;
  icon?: React.ComponentType<{ className?: string; size?: number; stroke?: number }>;
  isActive?: boolean;
  items?: NavItem[];
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function isItemRouteActive(item: NavItem, pathname: string): boolean {
  if (item.url) {
    if (item.url === '/') return pathname === '/';
    if (pathname === item.url || pathname.startsWith(`${item.url}/`)) return true;
  }
  return item.items?.some((child) => isItemRouteActive(child, pathname)) ?? false;
}

function filterNavTree(items: NavItem[], query: string): NavItem[] {
  const normalizedQuery = normalizeText(query.trim());
  if (!normalizedQuery) return items;

  return items.reduce<NavItem[]>((acc, item) => {
    const titleMatches = normalizeText(item.title).includes(normalizedQuery);
    const filteredChildren = item.items ? filterNavTree(item.items, query) : undefined;

    if (titleMatches) {
      acc.push({
        ...item,
        isActive: true,
        items: item.items,
      });
    } else if (filteredChildren && filteredChildren.length > 0) {
      acc.push({
        ...item,
        isActive: true,
        items: filteredChildren,
      });
    }

    return acc;
  }, []);
}

export function NavMain({ items }: { items: NavItem[] }) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredItems = React.useMemo(
    () => filterNavTree(items, searchQuery),
    [items, searchQuery],
  );

  const isSearching = searchQuery.trim().length > 0;

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2.5">
        <div className="relative">
          <IconSearch
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            stroke={1.75}
          />
          <SidebarInput
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar módulo..."
            aria-label="Buscar módulo"
            className="h-8 bg-background pl-8 pr-11 text-xs shadow-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Limpiar búsqueda"
            >
              <IconX className="size-3.5" stroke={2} />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground sm:inline-block">
              ⌘K
            </kbd>
          )}
        </div>

        {filteredItems.length > 0 ? (
          <SidebarMenu>
            {filteredItems.map((item) => (
              <NavMenuItem
                key={`${item.title}-${isSearching ? 'open' : 'default'}`}
                item={item}
                forceOpen={isSearching && Boolean(item.isActive)}
              />
            ))}
          </SidebarMenu>
        ) : (
          <div className="px-2 py-6 text-center text-xs text-muted-foreground">
            Sin resultados para &ldquo;{searchQuery}&rdquo;
          </div>
        )}
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function NavMenuItem({ item, forceOpen = false }: { item: NavItem; forceOpen?: boolean }) {
  const pathname = usePathname();
  const hasSubItems = item.items && item.items.length > 0;
  const hasActiveRoute = isItemRouteActive(item, pathname);

  if (!hasSubItems) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton asChild tooltip={item.title} isActive={pathname === item.url}>
          <Link href={item.url || '#'}>
            {item.icon && <item.icon size={19} stroke={1.75} />}
            <span>{item.title}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <Collapsible defaultOpen={forceOpen || hasActiveRoute} asChild className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton tooltip={item.title}>
            {item.icon && <item.icon size={19} stroke={1.75} />}
            <span className="flex-1 text-left">{item.title}</span>
            <IconChevronRight
              size={15}
              stroke={1.75}
              className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
            />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.items!.map((subItem) => (
              <NavSubItem
                key={`${subItem.title}-${forceOpen ? 'open' : 'default'}`}
                item={subItem}
                forceOpen={forceOpen && Boolean(subItem.isActive)}
              />
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

function NavSubItem({ item, forceOpen = false }: { item: NavItem; forceOpen?: boolean }) {
  const pathname = usePathname();
  const hasSubItems = item.items && item.items.length > 0;
  const hasActiveRoute = isItemRouteActive(item, pathname);

  if (!hasSubItems) {
    return (
      <SidebarMenuSubItem>
        <SidebarMenuSubButton asChild isActive={pathname === item.url}>
          <Link href={item.url || '#'} className="flex items-center gap-2.5">
            {item.icon && <item.icon size={16} stroke={1.75} />}
            <span className="text-sm">{item.title}</span>
          </Link>
        </SidebarMenuSubButton>
      </SidebarMenuSubItem>
    );
  }

  return (
    <SidebarMenuSubItem>
      <Collapsible defaultOpen={forceOpen || hasActiveRoute} className="group/sub-collapsible">
        <CollapsibleTrigger asChild>
          <SidebarMenuSubButton className="w-full cursor-pointer">
            <div className="flex w-full items-center gap-2.5">
              {item.icon && <item.icon size={16} stroke={1.75} />}
              <span className="flex-1 text-left text-sm">{item.title}</span>
              <IconChevronRight
                size={13}
                stroke={1.75}
                className="ml-auto transition-transform duration-200 group-data-[state=open]/sub-collapsible:rotate-90"
              />
            </div>
          </SidebarMenuSubButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="ml-3.5 border-l border-sidebar-border/60 pl-2">
            {item.items!.map((innerItem) => (
              <SidebarMenuSubItem key={innerItem.title}>
                <SidebarMenuSubButton asChild isActive={pathname === innerItem.url}>
                  <Link href={innerItem.url || '#'} className="flex items-center gap-2">
                    {innerItem.icon && <innerItem.icon size={14} stroke={1.75} />}
                    <span className="text-xs">{innerItem.title}</span>
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuSubItem>
  );
}
