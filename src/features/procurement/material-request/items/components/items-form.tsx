import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import {
  ModelsItem,
  ModelsMaterialRequest,
  ModelsMaterialRequestItem,
  ServicesCreateMaterialRequestItemDto,
} from 'client'
import { zServicesCreateMaterialRequestItemDto } from 'client/zod.gen'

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

const route = getRouteApi(
  '/_authenticated/procurement/material-request/$id/items/add'
)

export function MaterialRequestItemsForm() {
  const { id } = route.useParams()
  const { useMaterialRequestItemsById, useItems } = useApi()
  const { data: itemsData } = useItems()
  const { data: materialRequestItemsData } = useMaterialRequestItemsById(
    id ?? ''
  )

  const MaterialRequestItems: ModelsMaterialRequestItem[] =
    (materialRequestItemsData?.data as ModelsMaterialRequest)?.items ?? []

  const items: ModelsItem[] = Array.isArray(itemsData?.data)
    ? (itemsData.data as ModelsItem[])
    : []

  // Get location data from ModelsLocation type
  const getMaterialRequestItemsData =
    (): ServicesCreateMaterialRequestItemDto => {
      return {
        item_id: '',
        quantity_requested: 1,
        unit_of_measure: 'kg',
        estimated_cost: null,
        purpose: '',
        justification: '',
        notes: '',
        preferred_vendor_id: null,
      }
    }

  const form = useForm<ServicesCreateMaterialRequestItemDto>({
    resolver: zodResolver(zServicesCreateMaterialRequestItemDto),
    defaultValues: getMaterialRequestItemsData(),
  })

  const onSubmit = (data: ServicesCreateMaterialRequestItemDto) => {
    console.log(data)
  }

  return (
    <Form {...form}>
      <form
        id='material-request-items-form'
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <Card>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
              <FormField
                control={form.control}
                name='item_id'
                render={({ field }) => (
                  <FormItem>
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
                name='quantity_requested'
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
            </div>

            <FormField
              control={form.control}
              name='justification'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Justification
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Explain why this item is needed...'
                      rows={2}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='notes'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Notes
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Additional notes...'
                      rows={2}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='flex justify-end gap-2'>
              <Button type='submit' form='material-request-items-form'>
                Add Item
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  )
}
