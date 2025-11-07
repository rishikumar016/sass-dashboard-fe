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
        'flex min-h-screen w-full flex-col items-center justify-center bg-background p-4',
        className
      )}
    >
      <Card className='w-full max-w-md border-destructive/30 bg-destructive/5 shadow-lg shadow-destructive/20'>
        <CardHeader className='text-center'>
          <div className='mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10'>
            <AlertCircle className='h-6 w-6 text-destructive' />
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

