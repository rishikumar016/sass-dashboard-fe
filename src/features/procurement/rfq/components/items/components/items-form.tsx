import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsItem } from 'client'
import { zServicesCreateRfqItemDto } from 'client/zod.gen'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import { Textarea } from '@/components/ui/textarea'

const route = getRouteApi('/_authenticated/procurement/rfqs/$id/items/add')

export function RfqItemsForm() {
  const { id } = route.useParams()
  const navigate = useNavigate()
  const { useItems, useCreateRfqItem } = useApi()
  const { data: itemsData } = useItems()
  const { mutateAsync: createRfqItem, isPending } = useCreateRfqItem()

  const items: ModelsItem[] = Array.isArray(itemsData?.data)
    ? (itemsData.data as ModelsItem[])
    : []

  // Get RFQ item default data
  const getRfqItemData = (): z.infer<typeof zServicesCreateRfqItemDto> => {
    return {
      item_id: '',
      quantity: 1,
      unit_of_measure: 'kg',
      item_description: '',
      target_unit_price: '0',
      max_budget_price: '0',
      line_number: 1,
    }
  }

  const form = useForm<z.infer<typeof zServicesCreateRfqItemDto>>({
    resolver: zodResolver(zServicesCreateRfqItemDto),
    defaultValues: getRfqItemData(),
  })

  const onSubmit = async (data: z.infer<typeof zServicesCreateRfqItemDto>) => {
    try {
      await createRfqItem({
        path: { id: id ?? '' },
        body: data,
      })
      toast.success('Item added successfully')
      navigate({ to: '/procurement/rfqs/$id', params: { id: id ?? '' } })
    } catch (error) {
      toast.error('Failed to add item')
      console.error(error)
    }
  }

  return (
    <Form {...form}>
      <form id='rfq-items-form' onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
              <FormField
                control={form.control}
                name='item_id'
                render={({ field }) => (
                  <FormItem className='lg:col-span-2'>
                    <FormLabel>Item</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value ?? undefined}
                    >
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select item' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {items.map((item) => (
                          <SelectItem key={item.id} value={item.id!}>
                            {item.name} ({item.sku})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='quantity'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        placeholder='100'
                        value={field.value ?? ''}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value ? parseFloat(e.target.value) : 0
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='unit_of_measure'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <FormControl>
                      <Input placeholder='kg, pcs, m' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
              <FormField
                control={form.control}
                name='target_unit_price'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Target Unit Price
                      <span className='text-muted-foreground ml-1 text-xs'>
                        (Optional)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        step='0.01'
                        placeholder='0.00'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='max_budget_price'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Max Budget Price
                      <span className='text-muted-foreground ml-1 text-xs'>
                        (Optional)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        step='0.01'
                        placeholder='0.00'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='line_number'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Line Number</FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        placeholder='1'
                        value={field.value ?? ''}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value ? parseInt(e.target.value) : 1
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name='item_description'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Item Description
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Specific requirements for this item...'
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='flex justify-end gap-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() =>
                  navigate({
                    to: '/procurement/rfqs/$id',
                    params: { id: id ?? '' },
                  })
                }
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type='submit' form='rfq-items-form' disabled={isPending}>
                {isPending ? 'Adding...' : 'Add Item'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  )
}
