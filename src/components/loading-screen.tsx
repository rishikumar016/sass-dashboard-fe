import { Loader2 } from 'lucide-react'

import { cn } from '@/lib/utils'

interface LoadingScreenProps {
  message?: string
  className?: string
}

export function LoadingScreen({
  message = 'Loading...',
  className,
}: LoadingScreenProps) {
  return (
    <div
      className={cn(
        'bg-background flex min-h-screen w-full flex-col items-center justify-center',
        className
      )}
    >
      <div className='flex flex-col items-center gap-4'>
        <Loader2 className='text-primary h-8 w-8 animate-spin' />
        <p className='text-muted-foreground text-sm'>{message}</p>
      </div>
    </div>
  )
}
