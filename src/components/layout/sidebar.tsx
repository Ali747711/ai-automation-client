import { useNavigate } from 'react-router-dom'
import {
  CreditCardIcon,
  LogOutIcon,
  MessageSquareIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  PlusIcon,
  SettingsIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/ui-store'

function initialsFromEmail(email: string | null | undefined): string {
  if (!email) return '?'
  const name = email.split('@')[0]
  return name.slice(0, 2).toUpperCase()
}

export function Sidebar() {
  const navigate = useNavigate()
  const collapsed = useUiStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const { user, signOut } = useAuth()

  async function handleSignOut() {
    try {
      await signOut()
      navigate('/sign-in', { replace: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not sign out')
    }
  }

  return (
    <aside
      data-collapsed={collapsed}
      className={cn(
        'flex h-full flex-col border-r bg-sidebar text-sidebar-foreground transition-[width] duration-150',
        collapsed ? 'w-14' : 'w-60',
      )}
    >
      <div
        className={cn(
          'flex h-12 items-center border-b',
          collapsed ? 'justify-center px-0' : 'justify-between px-3',
        )}
      >
        {!collapsed && (
          <span className="text-sm font-semibold tracking-tight">n8n.gen</span>
        )}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={toggleSidebar}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          </TooltipContent>
        </Tooltip>
      </div>

      <div className={cn('py-3', collapsed ? 'px-2' : 'px-3')}>
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon-sm"
                className="w-full"
                onClick={() => navigate('/app/c/new')}
                aria-label="New workflow"
              >
                <PlusIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">New workflow</TooltipContent>
          </Tooltip>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start"
            onClick={() => navigate('/app/c/new')}
          >
            <PlusIcon />
            New workflow
          </Button>
        )}
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        {!collapsed && (
          <div className="px-3 pb-1 text-xs font-medium text-muted-foreground">
            Conversations
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {collapsed ? (
            <div className="flex justify-center py-2 text-muted-foreground">
              <MessageSquareIcon className="size-4" />
            </div>
          ) : (
            <p className="px-1 py-2 text-xs text-muted-foreground">
              No conversations yet. Start a new workflow to begin.
            </p>
          )}
        </div>
      </div>

      <div
        className={cn(
          'border-t py-2',
          collapsed ? 'flex justify-center px-0' : 'px-2',
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                'group flex items-center gap-2 rounded-md text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                collapsed
                  ? 'p-1'
                  : 'w-full px-2 py-1.5 hover:bg-sidebar-accent/60 aria-expanded:bg-sidebar-accent/60',
              )}
              aria-label="Open user menu"
            >
              <Avatar size="sm">
                <AvatarImage src={user?.user_metadata?.avatar_url ?? undefined} />
                <AvatarFallback>{initialsFromEmail(user?.email)}</AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-xs font-medium">
                    {user?.email ?? 'Account'}
                  </span>
                  <span className="truncate text-[11px] text-muted-foreground">
                    Free plan
                  </span>
                </div>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={collapsed ? 'start' : 'end'} side="top" className="w-56">
            <DropdownMenuLabel className="truncate">
              {user?.email ?? 'Account'}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/app/settings/profile')}>
              <SettingsIcon />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/app/settings/billing')}>
              <CreditCardIcon />
              Billing
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
              <LogOutIcon />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  )
}
