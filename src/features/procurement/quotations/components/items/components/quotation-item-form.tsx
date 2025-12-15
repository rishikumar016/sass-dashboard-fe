import { useState } from 'react'
import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import {
  ModelsItem,
  ModelsQuotationItem,
  ServicesCreateQuotationItemDto,
} from 'client'
import { zServicesCreateQuotationItemDto } from 'client/zod.gen'
import { Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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

const route = getRouteApi('/_authenticated/procurement/quotations/$id/items/')

const UNIT_OF_MEASURE_OPTIONS = [
  { value: 'kg', label: 'Kilogram (kg)' },
  { value: 'g', label: 'Gram (g)' },
  { value: 'mg', label: 'Milligram (mg)' },
  { value: 'lb', label: 'Pound (lb)' },
  { value: 'oz', label: 'Ounce (oz)' },
  { value: 'l', label: 'Litre (L)' },
  { value: 'ml', label: 'Millilitre (mL)' },
  { value: 'pcs', label: 'Pieces (pcs)' },
  { value: 'unit', label: 'Unit' },
]

// Default form values
const defaultValues: z.infer<typeof zServicesCreateQuotationItemDto> = {
  item_description: '',
  quoted_quantity: 1,
  unit_of_measure: 'kg',
  unit_price: 0,
  discount_percent: 0,
  tax_percent: 18, // Default GST rate
  lead_time_days: 5,
  is_alternate: false,
  technical_specs: '',
  line_number: 1,
  vendor_notes: '',
  manufacturer_name: '',
  brand_name: '',
  model_number: '',
  part_number: '',
  origin_country: '',
  minimum_order_qty: undefined,
  quality_certificates: '',
  certifications: '',
  alternate_reason: '',
}

export function QuotationItemForm() {
  const { id } = route.useParams()
  const [selectedRfqItem, setSelectedRfqItem] = useState<string>('')

  const {
    useItems,
    useCreateQuotationItem,
    useGetQuotationById,
    useGetRfqById,
  } = useApi()

  const { data: itemsData } = useItems()
  const { mutateAsync: createQuotationItem, isPending: isCreating } =
    useCreateQuotationItem()

  // Get quotation data to find the RFQ ID
  const { data: quotationData } = useGetQuotationById(id || '')
  const rfqId = quotationData?.data?.rfq_id

  // Get RFQ data using the quotation's RFQ ID
  const { data: rfqData } = useGetRfqById(rfqId || '')

  const items: ModelsItem[] = Array.isArray(itemsData?.data)
    ? (itemsData.data as ModelsItem[])
    : []

  const form = useForm<z.infer<typeof zServicesCreateQuotationItemDto>>({
    resolver: zodResolver(zServicesCreateQuotationItemDto),
    defaultValues,
  })

  const rfqItems = (rfqData?.data?.items || []) as any[]

  // Get existing quotation items to track which RFQ items are already added
  const existingQuotationItems: ModelsQuotationItem[] = Array.isArray(
    quotationData?.data?.items
  )
    ? (quotationData.data.items as ModelsQuotationItem[])
    : []

  const addedRfqItemIds = existingQuotationItems
    .map((item) => item.rfq_item_id)
    .filter(Boolean)

  const availableRfqItems = rfqItems.filter(
    (item: any) => !addedRfqItemIds.includes(item.id)
  )

  // Add item from RFQ
  const addFromRfq = (rfqItem: any) => {
    form.setValue('rfq_item_id', rfqItem.id)
    form.setValue('item_id', rfqItem.item_id || undefined)
    form.setValue(
      'item_description',
      rfqItem.item_description || rfqItem.item?.name || ''
    )
    form.setValue('quoted_quantity', rfqItem.quantity || 1)
    form.setValue('unit_of_measure', rfqItem.unit_of_measure || 'kg')
    form.setValue(
      'unit_price',
      rfqItem.target_unit_price ? parseFloat(rfqItem.target_unit_price) : 0
    )
    form.setValue('technical_specs', rfqItem.technical_specs || '')
    form.setValue('line_number', rfqItem.line_number || 1)
    setSelectedRfqItem('')
  }

  // Submit form data
  const onSubmit = async (
    data: z.infer<typeof zServicesCreateQuotationItemDto>
  ) => {
    try {
      const payload: ServicesCreateQuotationItemDto = {
        rfq_item_id: data.rfq_item_id,
        item_id: data.item_id,
        item_description: data.item_description,
        quoted_quantity: data.quoted_quantity,
        unit_of_measure: data.unit_of_measure,
        unit_price: data.unit_price,
        discount_percent: data.discount_percent || 0,
        tax_percent: data.tax_percent || 0,
        lead_time_days: data.lead_time_days,
        is_alternate: data.is_alternate || false,
        technical_specs: data.technical_specs,
        line_number: data.line_number,
        vendor_notes: data.vendor_notes,
        manufacturer_name: data.manufacturer_name,
        brand_name: data.brand_name,
        model_number: data.model_number,
        part_number: data.part_number,
        origin_country: data.origin_country,
        minimum_order_qty: data.minimum_order_qty,
        quality_certificates: data.quality_certificates,
        certifications: data.certifications,
        alternate_reason: data.alternate_reason,
      }

      await createQuotationItem({
        path: {
          id: id ?? '',
        },
        body: payload,
      })

      form.reset(defaultValues)
      setSelectedRfqItem('')
    } catch (error) {
      console.error('Error saving quotation item:', error)
    }
  }

  const rfqItemId = form.watch('rfq_item_id')
  const linkedRfqItem = rfqItems.find((item: any) => item.id === rfqItemId)

  return <h1>Hello</h1>

  // return (
  //   <Card className='w-full'>
  //     <CardHeader>
  //       <div className='flex items-center justify-between'>
  //         <CardTitle className='flex items-center gap-2 text-xl'>
  //           <Plus className='h-5 w-5' />
  //           Add New Quotation Item
  //         </CardTitle>
  //       </div>
  //     </CardHeader>

  //     <CardContent>
  //       <Form {...form}>
  //         <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
  //           {/* RFQ Item Selection Section */}
  //           <div className='flex flex-wrap items-center gap-2 border-b pb-4'>
  //             {rfqId && availableRfqItems.length > 0 ? (
  //               <Select
  //                 value={selectedRfqItem}
  //                 onValueChange={(value) => {
  //                   setSelectedRfqItem(value)
  //                   const selectedItem = rfqItems.find(
  //                     (item: any) => item.id === value
  //                   )
  //                   if (selectedItem) {
  //                     addFromRfq(selectedItem)
  //                   }
  //                 }}
  //               >
  //                 <SelectTrigger className='w-[220px]'>
  //                   <SelectValue placeholder='Add from RFQ' />
  //                 </SelectTrigger>
  //                 <SelectContent>
  //                   {availableRfqItems.map((item: any) => (
  //                     <SelectItem key={item.id} value={item.id}>
  //                       {item.item?.name || item.item_description} (
  //                       {item.quantity} {item.unit_of_measure})
  //                     </SelectItem>
  //                   ))}
  //                 </SelectContent>
  //               </Select>
  //             ) : rfqId && availableRfqItems.length === 0 ? (
  //               <Button
  //                 type='button'
  //                 variant='outline'
  //                 disabled
  //                 className='w-[220px]'
  //               >
  //                 All RFQ items added
  //               </Button>
  //             ) : null}
  //             <Button type='button' variant='outline' onClick={() => form.reset(defaultValues)}>
  //               <Plus className='mr-2 h-4 w-4' /> Add Custom Item
  //             </Button>
  //           </div>

  //           {/* Linked RFQ Item Information */}
  //           {linkedRfqItem && (
  //             <Card>
  //               <CardHeader>
  //                 <div className='flex items-center gap-2'>
  //                   <CardTitle className='text-base'>RFQ Item Reference</CardTitle>
  //                   <span className='rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-600 dark:text-blue-400'>
  //                     From RFQ
  //                   </span>
  //                 </div>
  //               </CardHeader>
  //               <CardContent>
  //                 <div className='bg-muted rounded-md p-3 text-sm'>
  //                   <p className='font-medium'>
  //                     {linkedRfqItem.item?.name ||
  //                       linkedRfqItem.item_description}
  //                   </p>
  //                   <p className='text-muted-foreground mt-1 text-xs'>
  //                     Required: {linkedRfqItem.quantity}{' '}
  //                     {linkedRfqItem.unit_of_measure} | Target Price:{' '}
  //                     {linkedRfqItem.target_unit_price
  //                       ? `₹${parseFloat(linkedRfqItem.target_unit_price).toFixed(2)}`
  //                       : 'N/A'}
  //                   </p>
  //                 </div>
  //               </CardContent>
  //             </Card>
  //           )}

  //           {/* Hidden RFQ Item ID field */}
  //           <FormField
  //             control={form.control}
  //             name='rfq_item_id'
  //             render={({ field }) => (
  //               <FormItem className='hidden'>
  //                 <FormControl>
  //                   <Input type='hidden' {...field} value={field.value || ''} />
  //                 </FormControl>
  //               </FormItem>
  //             )}
  //           />

  //           {/* Item Selection */}
  //           <Card>
  //             <CardHeader>
  //               <CardTitle className='text-base'>Item Details</CardTitle>
  //             </CardHeader>
  //             <CardContent className='space-y-4'>
  //               <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
  //                 <FormField
  //                   control={form.control}
  //                   name='item_id'
  //                   render={({ field }) => (
  //                     <FormItem className='lg:col-span-2'>
  //                       <FormLabel>
  //                         Item
  //                         <span className='text-muted-foreground ml-1 text-xs'>
  //                           (Optional - if linked to inventory)
  //                         </span>
  //                       </FormLabel>
  //                       <Select
  //                         onValueChange={field.onChange}
  //                         value={field.value || undefined}
  //                         disabled={isCreating}
  //                       >
  //                         <FormControl className='w-full'>
  //                           <SelectTrigger>
  //                             <SelectValue placeholder='Select item (optional)' />
  //                           </SelectTrigger>
  //                         </FormControl>
  //                         <SelectContent>
  //                           {items.map((item) => (
  //                             <SelectItem key={item.id} value={item.id!}>
  //                               {item.name} ({item.sku})
  //                             </SelectItem>
  //                           ))}
  //                         </SelectContent>
  //                       </Select>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />

  //                 <FormField
  //                   control={form.control}
  //                   name='quoted_quantity'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>
  //                         Quoted Quantity
  //                         <span className='text-red-500'>*</span>
  //                       </FormLabel>
  //                       <FormControl>
  //                         <Input
  //                           type='number'
  //                           step='0.001'
  //                           placeholder='100'
  //                           value={field.value || ''}
  //                           onChange={(e) =>
  //                             field.onChange(parseFloat(e.target.value) || 0)
  //                           }
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />

  //                 <FormField
  //                   control={form.control}
  //                   name='unit_of_measure'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>Unit of Measure</FormLabel>
  //                       <Select
  //                         onValueChange={field.onChange}
  //                         value={field.value ?? undefined}
  //                         disabled={isCreating}
  //                       >
  //                         <FormControl className='w-full'>
  //                           <SelectTrigger>
  //                             <SelectValue placeholder='Select unit' />
  //                           </SelectTrigger>
  //                         </FormControl>
  //                         <SelectContent>
  //                           {UNIT_OF_MEASURE_OPTIONS.map((option) => (
  //                             <SelectItem
  //                               key={option.value}
  //                               value={option.value}
  //                             >
  //                               {option.label}
  //                             </SelectItem>
  //                           ))}
  //                         </SelectContent>
  //                       </Select>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />
  //               </div>

  //               <FormField
  //                 control={form.control}
  //                 name='item_description'
  //                 render={({ field }) => (
  //                   <FormItem>
  //                     <FormLabel>
  //                       Item Description
  //                       <span className='text-red-500'>*</span>
  //                     </FormLabel>
  //                     <FormControl>
  //                       <Textarea
  //                         placeholder='Description of the item being quoted...'
  //                         rows={3}
  //                         {...field}
  //                         disabled={isCreating}
  //                       />
  //                     </FormControl>
  //                     <FormMessage />
  //                   </FormItem>
  //                 )}
  //               />
  //             </CardContent>
  //           </Card>

  //           {/* Pricing and Terms */}
  //           <Card>
  //             <CardHeader>
  //               <CardTitle className='text-base'>Pricing & Terms</CardTitle>
  //             </CardHeader>
  //             <CardContent className='space-y-4'>
  //               <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
  //                 <FormField
  //                   control={form.control}
  //                   name='line_number'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>Line Number</FormLabel>
  //                       <FormControl>
  //                         <Input
  //                           type='number'
  //                           placeholder='1'
  //                           value={field.value || ''}
  //                           onChange={(e) =>
  //                             field.onChange(parseInt(e.target.value) || 1)
  //                           }
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />

  //                 <FormField
  //                   control={form.control}
  //                   name='unit_price'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>
  //                         Unit Price
  //                         <span className='text-red-500'>*</span>
  //                       </FormLabel>
  //                       <FormControl>
  //                         <Input
  //                           type='number'
  //                           step='0.01'
  //                           placeholder='24.75'
  //                           value={field.value || ''}
  //                           onChange={(e) =>
  //                             field.onChange(parseFloat(e.target.value) || 0)
  //                           }
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />

  //                 <FormField
  //                   control={form.control}
  //                   name='discount_percent'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>Discount %</FormLabel>
  //                       <FormControl>
  //                         <Input
  //                           type='number'
  //                           step='0.01'
  //                           placeholder='2.5'
  //                           value={field.value || ''}
  //                           onChange={(e) =>
  //                             field.onChange(parseFloat(e.target.value) || 0)
  //                           }
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />

  //                 <FormField
  //                   control={form.control}
  //                   name='tax_percent'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>Tax %</FormLabel>
  //                       <FormControl>
  //                         <Input
  //                           type='number'
  //                           step='0.01'
  //                           placeholder='18'
  //                           value={field.value || ''}
  //                           onChange={(e) =>
  //                             field.onChange(parseFloat(e.target.value) || 0)
  //                           }
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />

  //                 <FormField
  //                   control={form.control}
  //                   name='lead_time_days'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>Lead Time (Days)</FormLabel>
  //                       <FormControl>
  //                         <Input
  //                           type='number'
  //                           placeholder='5'
  //                           value={field.value || ''}
  //                           onChange={(e) =>
  //                             field.onChange(parseInt(e.target.value) || 0)
  //                           }
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />

  //                 <FormField
  //                   control={form.control}
  //                   name='is_alternate'
  //                   render={({ field }) => (
  //                     <FormItem className='flex items-center space-x-2'>
  //                       <FormControl>
  //                         <input
  //                           type='checkbox'
  //                           checked={field.value || false}
  //                           onChange={(e) => field.onChange(e.target.checked)}
  //                           disabled={isCreating}
  //                           className='h-4 w-4'
  //                         />
  //                       </FormControl>
  //                       <FormLabel className='mt-0'>
  //                         Is Alternate Item
  //                       </FormLabel>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />
  //               </div>
  //             </CardContent>
  //           </Card>

  //           {/* Technical Specifications & Additional Info */}
  //           <Card>
  //             <CardHeader>
  //               <CardTitle className='text-base'>
  //                 Technical Specifications & Additional Info
  //               </CardTitle>
  //             </CardHeader>
  //             <CardContent className='space-y-4'>
  //               <FormField
  //                 control={form.control}
  //                 name='technical_specs'
  //                 render={({ field }) => (
  //                   <FormItem>
  //                     <FormLabel>Technical Specs</FormLabel>
  //                     <FormControl>
  //                       <Textarea
  //                         placeholder='Technical specifications and requirements...'
  //                         rows={3}
  //                         {...field}
  //                         value={field.value || ''}
  //                         disabled={isCreating}
  //                       />
  //                     </FormControl>
  //                     <FormMessage />
  //                   </FormItem>
  //                 )}
  //               />

  //               <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
  //                 <FormField
  //                   control={form.control}
  //                   name='manufacturer_name'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>Manufacturer</FormLabel>
  //                       <FormControl>
  //                         <Input
  //                           placeholder='Manufacturer name'
  //                           {...field}
  //                           value={field.value || ''}
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />

  //                 <FormField
  //                   control={form.control}
  //                   name='brand_name'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>Brand</FormLabel>
  //                       <FormControl>
  //                         <Input
  //                           placeholder='Brand name'
  //                           {...field}
  //                           value={field.value || ''}
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />

  //                 <FormField
  //                   control={form.control}
  //                   name='model_number'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>Model Number</FormLabel>
  //                       <FormControl>
  //                         <Input
  //                           placeholder='Model number'
  //                           {...field}
  //                           value={field.value || ''}
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />
  //               </div>

  //               <FormField
  //                 control={form.control}
  //                 name='vendor_notes'
  //                 render={({ field }) => (
  //                   <FormItem>
  //                     <FormLabel>Vendor Notes</FormLabel>
  //                     <FormControl>
  //                       <Textarea
  //                         placeholder='Additional notes from vendor...'
  //                         rows={2}
  //                         {...field}
  //                         value={field.value || ''}
  //                         disabled={isCreating}
  //                       />
  //                     </FormControl>
  //                     <FormMessage />
  //                   </FormItem>
  //                 )}
  //               />

  //               {form.watch('is_alternate') && (
  //                 <FormField
  //                   control={form.control}
  //                   name='alternate_reason'
  //                   render={({ field }) => (
  //                     <FormItem>
  //                       <FormLabel>Alternate Reason</FormLabel>
  //                       <FormControl>
  //                         <Textarea
  //                           placeholder='Reason for providing alternate item...'
  //                           rows={2}
  //                           {...field}
  //                           value={field.value || ''}
  //                           disabled={isCreating}
  //                         />
  //                       </FormControl>
  //                       <FormMessage />
  //                     </FormItem>
  //                   )}
  //                 />
  //               )}
  //             </CardContent>
  //           </Card>

  //           {/* Form Actions */}
  //           <div className='flex justify-end gap-2'>
  //             <Button type='submit' disabled={isCreating}>
  //               {isCreating ? 'Adding...' : 'Add Item'}
  //             </Button>
  //           </div>
  //         </form>
  //       </Form>
  //     </CardContent>
  //   </Card>
  // )
}
