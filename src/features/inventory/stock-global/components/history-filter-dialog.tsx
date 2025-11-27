import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { zModelsTransactionType } from 'client/zod.gen'
import { Filter } from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Filter form schema
const filterSchema = z.object({
  item_id: z.string().min(1, 'Item is required'),
  location_id: z.string().optional(),
  transaction_type: zModelsTransactionType.optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
})

const route = getRouteApi('/_authenticated/inventory/stock')

type HistoryFilterDialogProps = {
  dialogId?: string
  dialogData?: {
    selectedItemId?: string
    filters?: {
      location_id?: string
      transaction_type?: string
      start_date?: string
      end_date?: string
    }
    onApplyFilters?: (
      itemId: string,
      filters: {
        location_id?: string
        transaction_type?: string
        start_date?: string
        end_date?: string
      }
    ) => void
  }
}

export const HistoryFilterDialog = ({
  dialogId,
  dialogData,
}: HistoryFilterDialogProps) => {
  const { closeDialog, closeDialogById } = useDialog()
  const { item_id } = route.useSearch()
  const { useLocations, useItems } = useApi()

  const { data: locationsData } = useLocations()
  const { data: itemsData } = useItems()

  const locations = Array.isArray(locationsData?.data) ? locationsData.data : []
  const items = Array.isArray(itemsData?.data) ? itemsData.data : []

  // Helper to convert ISO date to date input format (YYYY-MM-DD)
  const formatDateForInput = (isoDate?: string) => {
    if (!isoDate) return ''
    try {
      const date = new Date(isoDate)
      return date.toISOString().split('T')[0]
    } catch {
      return ''
    }
  }

  // Form state for filters
  const form = useForm<z.infer<typeof filterSchema>>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      item_id: dialogData?.selectedItemId || item_id || '',
      location_id: dialogData?.filters?.location_id || '',
      transaction_type: dialogData?.filters?.transaction_type as any,
      start_date: formatDateForInput(dialogData?.filters?.start_date),
      end_date: formatDateForInput(dialogData?.filters?.end_date),
    },
  })

  // Handle filter submission
  const onSubmit = async (values: z.infer<typeof filterSchema>) => {
    // Call the callback function passed from parent
    dialogData?.onApplyFilters?.(values.item_id, {
      location_id: values.location_id || undefined,
      transaction_type: values.transaction_type || undefined,
      start_date: values.start_date
        ? new Date(values.start_date).toISOString()
        : undefined,
      end_date: values.end_date
        ? new Date(values.end_date).toISOString()
        : undefined,
    })

    // Close the dialog
    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }
  }
  const handleClearFilters = () => {
    form.reset({
      item_id: dialogData?.selectedItemId || item_id || '',
      location_id: '',
      transaction_type: undefined,
      start_date: '',
      end_date: '',
    })
  }

  const handleCancel = () => {
    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }
  }

  return (
    <DialogContent className='sm:max-w-4xl'>
      <DialogHeader>
        <DialogTitle className='flex items-center gap-2'>
          <Filter className='h-5 w-5' />
          Filter Transaction History
        </DialogTitle>
        <DialogDescription>
          Select filters to view specific stock transactions
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
            {/* Item */}
            <FormField
              control={form.control}
              name='item_id'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl className='w-full'>
                      <SelectTrigger>
                        <SelectValue placeholder='Select item' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {items.map((item: any) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name} ({item.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Location */}
            <FormField
              control={form.control}
              name='location_id'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <Select
                    onValueChange={(value) =>
                      field.onChange(value === 'all' ? '' : value)
                    }
                    value={field.value || 'all'}
                  >
                    <FormControl className='w-full'>
                      <SelectTrigger>
                        <SelectValue placeholder='All locations' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='all'>All Locations</SelectItem>
                      {locations.map((location: any) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.name} ({location.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Transaction Type */}
            <FormField
              control={form.control}
              name='transaction_type'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Transaction Type</FormLabel>
                  <Select
                    onValueChange={(value) =>
                      field.onChange(value === 'all' ? undefined : value)
                    }
                    value={field.value || 'all'}
                  >
                    <FormControl className='w-full'>
                      <SelectTrigger>
                        <SelectValue placeholder='All transaction types' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='all'>All Types</SelectItem>
                      {Object.values(zModelsTransactionType.enum).map(
                        (type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Start Date */}
            <FormField
              control={form.control}
              name='start_date'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} className='w-full' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* End Date */}
            <FormField
              control={form.control}
              name='end_date'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Date</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} className='w-full' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </form>
      </Form>

      <DialogFooter className='gap-2 sm:gap-0'>
        <Button type='button' variant='outline' onClick={handleClearFilters}>
          Clear Filters
        </Button>
        <Button type='button' variant='outline' onClick={handleCancel}>
          Cancel
        </Button>
        <Button type='submit' onClick={form.handleSubmit(onSubmit)}>
          <Filter className='mr-2 h-4 w-4' />
          Apply Filters
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
