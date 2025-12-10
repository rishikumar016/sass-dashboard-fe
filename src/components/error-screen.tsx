import { AlertCircle } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface ErrorScreenProps {
  message?: string
  onRetry?: () => void
  className?: string
}

export function ErrorScreen({
  message = 'Something went wrong',
  onRetry,
  className,
}: ErrorScreenProps) {
  return (
    <div
      className={cn(
        'bg-background flex min-h-screen w-full flex-col items-center justify-center p-4',
        className
      )}
    >
      <Card className='border-destructive/30 bg-destructive/5 shadow-destructive/20 w-full max-w-md shadow-lg'>
        <CardHeader className='text-center'>
          <div className='bg-destructive/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full'>
            <AlertCircle className='text-destructive h-6 w-6' />
          </div>
          <CardTitle>Error</CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        {onRetry && (
          <CardContent className='flex justify-center'>
            <Button onClick={onRetry} variant='outline' size='sm'>
              Try Again
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
