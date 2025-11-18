'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import {
  ServicesCreateCategoryRequest,
  ServicesUpdateCategoryRequest,
} from '@varaha-erp/typescript-sdk'
import '@varaha-erp/typescript-sdk/zod.gen'
import {
  zServicesCreateCategoryRequest,
  zServicesUpdateCategoryRequest,
} from '@varaha-erp/typescript-sdk/zod.gen'
import { FolderTree } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogContent,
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
import { Textarea } from '@/components/ui/textarea'
import { CategoryNode } from '../utils/tree'

type CategoriesActionDialogProps = {
  dialogId?: string
  dialogData?: {
    category?: CategoryNode
    mode?: 'add' | 'edit'
  }
}

export function CategoriesActionDialog({
  dialogId,
  dialogData,
}: CategoriesActionDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const currentRow = dialogData?.category
  const mode = dialogData?.mode || 'add'
  const isEdit = mode === 'edit' && !!currentRow
  const { useCreateCategory, useUpdateCategory, useCategories } = useApi()

  const { mutateAsync: createCategory } = useCreateCategory()
  const { mutateAsync: updateCategory } = useUpdateCategory()

  // Fetch categories from API
  const { data: categoriesData, isLoading: categoriesLoading } = useCategories()

  // Get category data from CategoryNode type
  const getCategoryData = () => {
    if (!isEdit || !currentRow) {
      return {
        name: '',
        description: '',
        parent_id: undefined,
        is_active: true as const,
      }
    }

    // currentRow is CategoryNode from the tree
    return {
      name: currentRow?.name || '',
      description: currentRow?.description || '',
      parent_id: currentRow?.parent?.id || undefined,
      is_active: currentRow?.is_active ?? true,
    }
  }

  const form = useForm<
    ServicesCreateCategoryRequest | ServicesUpdateCategoryRequest
  >({
    resolver: zodResolver(
      isEdit ? zServicesUpdateCategoryRequest : zServicesCreateCategoryRequest
    ),
    defaultValues: getCategoryData(),
  })

  // Update form values when department data changes (for edit mode)
  useEffect(() => {
    if (isEdit && currentRow) {
      const categoryData = getCategoryData()
      form.reset(categoryData)
    }
  }, [isEdit, currentRow])

  const onSubmit = async (
    values: ServicesCreateCategoryRequest | ServicesUpdateCategoryRequest
  ) => {
    // Close dialog immediately
    form.reset()
    closeDialog()

    if (isEdit && currentRow) {
      await updateCategory({
        path: {
          id: currentRow?.id || '',
        },
        body: values,
      })
    } else {
      // Create new category
      await createCategory({
        body: values as ServicesCreateCategoryRequest,
      })
    }
  }

  const handleCancel = () => {
    form.reset()
    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }
  }

  return (
    <>
      <DialogContent className='flex max-h-[90vh] flex-col overflow-hidden sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-xl'>
            <FolderTree className='h-5 w-5' />
            {isEdit ? 'Edit Category' : 'Add New Category'}
          </DialogTitle>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-1'>
          <Form {...form}>
            <form
              id='category-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-6'
            >
              {/* Personal Information Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Category Information
                </h3>

                <FormField
                  control={form.control}
                  name='name'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder='Category Name'
                          autoComplete='name'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Description Section */}
              <div className='space-y-4'>
                <FormField
                  control={form.control}
                  name='description'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Category Description'
                          autoComplete='description'
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Status & Parent Category Section */}
              <div className='space-y-4'>
                <div className='grid grid-cols-2 gap-4'>
                  <FormField
                    control={form.control}
                    name='is_active'
                    render={({ field }) => (
                      <FormItem className={cn(!isEdit && 'hidden')}>
                        <FormLabel>Status</FormLabel>
                        <Select
                          onValueChange={(value) =>
                            field.onChange(value === 'Active')
                          }
                          value={
                            field.value === undefined
                              ? undefined
                              : field.value
                                ? 'Active'
                                : 'Inactive'
                          }
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select Status' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='Active'>Active</SelectItem>
                            <SelectItem value='Inactive'>Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='parent_id'
                    render={({ field }) => (
                      <FormItem className={cn(isEdit && 'hidden')}>
                        <FormLabel>Parent Category</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={categoriesLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue
                                placeholder={
                                  categoriesLoading
                                    ? 'Loading categories...'
                                    : 'Select a category'
                                }
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categoriesData?.data?.map((category) => {
                              // Find matching predefined role for styling
                              return (
                                <SelectItem
                                  key={category.id}
                                  value={category.id || ''}
                                >
                                  {category.name}
                                </SelectItem>
                              )
                            })}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </form>
          </Form>
        </div>

        <DialogFooter className='gap-2'>
          <Button type='button' variant='outline' onClick={handleCancel}>
            Cancel
          </Button>
          <Button type='submit' form='category-form'>
            {isEdit ? 'Update Category' : 'Create Category'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
