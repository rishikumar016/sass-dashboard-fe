import { useApi } from '@/api'
import { Bell, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function ReorderActions() {
  const { useGenerateReorderAlerts } = useApi()
  const { mutateAsync: generateAlerts, isPending } = useGenerateReorderAlerts()

  const handleGenerateAlerts = async () => {
    toast.promise(
      generateAlerts({
        body: {
          auto_create: true,
        },
      }),
      {
        loading: 'Generating alerts...',
        success: 'Alerts generated successfully',
        error: 'Failed to generate alerts',
      }
    )
  }

  return (
    <Card className='hover:border-primary/50 max-w-md border-2 transition-all hover:shadow-md'>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <CardTitle className='text-muted-foreground text-sm font-medium'>
            Generate Reorder Alerts
          </CardTitle>
          <div className='rounded-full bg-yellow-500/10 p-2'>
            <Sparkles className='h-4 w-4' />
          </div>
        </div>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='space-y-2'>
          <p className='text-muted-foreground text-sm leading-relaxed'>
            This Action will scan the inventory and generate alerts for items
            that are below the reorder point.
          </p>
        </div>
        <Button
          onClick={handleGenerateAlerts}
          disabled={isPending}
          className='w-full'
          size='lg'
        >
          <Bell className={cn('mr-2 h-4 w-4', isPending && 'animate-pulse')} />
          Generate Alerts Now
        </Button>
      </CardContent>
    </Card>
  )
}
