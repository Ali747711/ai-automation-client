import { SparklesIcon } from 'lucide-react'

import { ChatInput } from '@/components/chat/chat-input'
import { Button } from '@/components/ui/button'

const STARTER_PROMPTS: readonly string[] = [
  'Send a Telegram message when a new Google Form is submitted',
  'Post new RSS feed items to a Slack channel every hour',
  'Summarize unread Gmail messages with OpenAI every morning at 9am',
  'Save new Airtable rows to a Google Sheet daily',
]

export function ChatPage() {
  function handleStarter(prompt: string) {
    // TODO(phase-2): kick off `use-workflow-stream` with this prompt
    console.info('[chat] starter clicked:', prompt)
  }

  function handleSubmit(value: string) {
    // TODO(phase-2): route through conversation + streaming hook
    console.info('[chat] message submitted:', value)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex h-full w-full max-w-[760px] flex-col items-center justify-center px-4 py-12">
          <div className="flex size-10 items-center justify-center rounded-full border bg-card text-muted-foreground">
            <SparklesIcon className="size-5" />
          </div>
          <h2 className="mt-4 text-lg font-semibold tracking-tight">
            What should we automate?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Describe a workflow in plain English. We'll return an importable n8n JSON file.
          </p>

          <div className="mt-8 grid w-full gap-2 sm:grid-cols-2">
            {STARTER_PROMPTS.map((prompt) => (
              <Button
                key={prompt}
                variant="outline"
                size="sm"
                onClick={() => handleStarter(prompt)}
                className="h-auto min-h-9 justify-start whitespace-normal px-3 py-2 text-left text-sm font-normal text-foreground/90"
              >
                {prompt}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t bg-background">
        <div className="mx-auto w-full max-w-[760px] px-4 py-4">
          <ChatInput onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  )
}
