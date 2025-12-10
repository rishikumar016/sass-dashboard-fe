'use client'

import { useId, useMemo, useState } from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface DateInputProps {
  value?: Date | string
  onChange?: (date: Date | undefined) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function DateInput({
  value,
  onChange,
  placeholder = 'Pick a date',
  className,
  disabled,
}: DateInputProps) {
  const id = useId()
  const [open, setOpen] = useState(false)

  // Convert string to Date if needed
  const dateValue = useMemo(() => {
    if (!value) return undefined
    if (value instanceof Date) return value
    const parsed = new Date(value)
    return isNaN(parsed.getTime()) ? undefined : parsed
  }, [value])

  const handleDateChange = (date: Date | undefined) => {
    onChange?.(date)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant={'outline'}
          disabled={disabled}
          className={cn(
            'group bg-background hover:bg-background focus-visible:border-ring focus-visible:outline-ring/20 w-full justify-between px-3 font-normal outline-offset-0 focus-visible:outline-[3px]',
            !dateValue && 'text-muted-foreground',
            className
          )}
        >
          <span
            className={cn('truncate', !dateValue && 'text-muted-foreground')}
          >
            {dateValue ? format(dateValue, 'LLL dd, y') : placeholder}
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
        <Calendar
          mode='single'
          selected={dateValue}
          onSelect={handleDateChange}
        />
      </PopoverContent>
    </Popover>
  )
}
