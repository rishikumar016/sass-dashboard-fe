'use client'

import { useId } from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { DateRange } from 'react-day-picker'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface DateRangePickerProps {
  value?: DateRange
  onChange?: (range: DateRange | undefined) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function DateRangePicker({
  value,
  onChange,
  placeholder = 'Pick a date range',
  className,
  disabled,
}: DateRangePickerProps) {
  const id = useId()

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant={'outline'}
          disabled={disabled}
          className={cn(
            'group bg-background hover:bg-background focus-visible:border-ring focus-visible:outline-ring/20 w-full justify-between px-3 font-normal outline-offset-0 focus-visible:outline-[3px]',
            !value && 'text-muted-foreground',
            className
          )}
        >
          <span className={cn('truncate', !value && 'text-muted-foreground')}>
            {value?.from ? (
              value.to ? (
                <>
                  {format(value.from, 'LLL dd, y')} -{' '}
                  {format(value.to, 'LLL dd, y')}
                </>
              ) : (
                format(value.from, 'LLL dd, y')
              )
            ) : (
              placeholder
            )}
          </span>
          <CalendarIcon
            size={16}
            strokeWidth={2}
            className='text-muted-foreground/80 group-hover:text-foreground shrink-0 transition-colors'
            aria-hidden='true'
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-2' align='start'>
        <Calendar mode='range' selected={value} onSelect={onChange} />
      </PopoverContent>
    </Popover>
  )
}
