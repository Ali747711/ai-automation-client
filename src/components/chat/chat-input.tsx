import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUpIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const CHAT_INPUT_MAX_LENGTH = 4000

interface ChatInputProps {
  onSubmit: (value: string) => void
  disabled?: boolean
  placeholder?: string
}

export function ChatInput({
  onSubmit,
  disabled = false,
  placeholder = 'Describe the automation you want to build…',
}: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`
  }, [value])

  const trimmed = value.trim()
  const canSubmit = !disabled && trimmed.length > 0

  function submit() {
    if (!canSubmit) return
    onSubmit(trimmed)
    setValue('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-2 rounded-xl border bg-card p-3 shadow-xs focus-within:border-ring/60 focus-within:ring-3 focus-within:ring-ring/20"
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => setValue(event.target.value.slice(0, CHAT_INPUT_MAX_LENGTH))}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        aria-label="Message"
        className={cn(
          'w-full resize-none bg-transparent text-sm leading-6 outline-none placeholder:text-muted-foreground/70',
          'max-h-60 min-h-[1.5rem] overflow-y-auto',
        )}
      />
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {value.length.toLocaleString()} / {CHAT_INPUT_MAX_LENGTH.toLocaleString()}
        </span>
        <Button
          type="submit"
          size="icon-sm"
          disabled={!canSubmit}
          aria-label="Send message"
        >
          <ArrowUpIcon />
        </Button>
      </div>
    </form>
  )
}
