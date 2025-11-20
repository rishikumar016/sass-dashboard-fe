import { ModelsItem } from '@varaha-erp/typescript-sdk'
import {
  Package,
  Barcode,
  Layers,
  DollarSign,
  Ruler,
  Weight,
  Clock,
  AlertTriangle,
  FileText,
  Tag,
  Percent,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

interface ItemViewProps {
  item: ModelsItem
}

export function ItemView({ item }: ItemViewProps) {
  const getItemTypeBadge = (type: string) => {
    const variants = {
      RAW_MATERIAL: {
        label: 'Raw Material',
        variant: 'default' as const,
        className:
          'bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0',
      },
      COMPONENT: {
        label: 'Component',
        variant: 'secondary' as const,
        className:
          'bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0',
      },
      FINISHED_PRODUCT: {
        label: 'Finished Product',
        variant: 'outline' as const,
        className:
          'bg-gradient-to-r from-green-500 to-green-600 text-white border-0',
      },
    }
    return variants[type as keyof typeof variants] || variants.RAW_MATERIAL
  }

  const itemType = getItemTypeBadge(item.item_type as string)

  return (
    <div className='space-y-6'>
      {/* Header Section with Gradient */}
      <Card className='overflow-hidden border-2 shadow-lg transition-shadow hover:shadow-xl'>
        <div>
          <CardHeader>
            <div className='flex items-start justify-between gap-6'>
              <div className='flex-1 space-y-3'>
                <div className='flex flex-wrap items-center gap-3'>
                  <CardTitle className='text-4xl font-bold'>
                    {item.name}
                  </CardTitle>
                  <Badge className={itemType.className}>{itemType.label}</Badge>
                </div>
                {item.description && (
                  <p className='text-muted-foreground text-base'>
                    {item.description}
                  </p>
                )}
                <div className='flex flex-wrap gap-2'>
                  <Badge variant='outline' className='font-mono text-xs'>
                    <Tag className='mr-1 h-3 w-3' />
                    SKU: {item.sku}
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    <Package className='mr-1 h-3 w-3' />
                    {item.unit_of_measure}
                  </Badge>
                </div>
              </div>
              {item.image_url && (
                <div className='shrink-0'>
                  <div className='ring-primary/20 relative overflow-hidden rounded-xl shadow-lg ring-2 transition-transform hover:scale-105'>
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className='h-32 w-32 object-cover'
                    />
                    <div className='absolute inset-0 bg-linear-to-t from-black/20 to-transparent' />
                  </div>
                </div>
              )}
            </div>
          </CardHeader>
        </div>
      </Card>

      <div className='grid gap-6 md:grid-cols-2'>
        {/* Basic Information */}
        <Card className='hover:border-primary/50 border-2 transition-all hover:shadow-md'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-lg'>
              <div className='bg-primary/10 rounded-full p-2'>
                <Package className='text-primary h-5 w-5' />
              </div>
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-2'>
            <InfoRow
              label='SKU'
              value={item.sku || ''}
              icon={<Tag className='h-4 w-4' />}
            />
            <InfoRow
              label='Unit of Measure'
              value={item.unit_of_measure || ''}
              icon={<Ruler className='h-4 w-4' />}
            />
            {item.barcode && (
              <InfoRow
                label='Barcode'
                value={item.barcode}
                icon={<Barcode className='h-4 w-4' />}
              />
            )}
            {item.hsn_code && (
              <InfoRow
                label='HSN Code'
                value={item.hsn_code}
                icon={<FileText className='h-4 w-4' />}
              />
            )}
            {item.category_id && (
              <InfoRow
                label='Category ID'
                value={item.category_id}
                icon={<Layers className='h-4 w-4' />}
              />
            )}
            {item.quality_grade && (
              <InfoRow
                label='Quality Grade'
                value={item.quality_grade}
                icon={<Tag className='h-4 w-4' />}
              />
            )}
          </CardContent>
        </Card>

        {/* Pricing & Tax */}
        <Card className='hover:border-primary/50 border-2 transition-all hover:shadow-md'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-lg'>
              <div className='rounded-full bg-green-500/10 p-2'>
                <DollarSign className='h-5 w-5 text-green-600 dark:text-green-400' />
              </div>
              Pricing & Tax
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-2'>
            {item.unit_price !== undefined && (
              <InfoRow
                label='Unit Price'
                value={`${item.currency || 'USD'} ${item.unit_price.toFixed(2)}`}
                icon={<DollarSign className='h-4 w-4' />}
              />
            )}
            {item.currency && (
              <InfoRow
                label='Currency'
                value={item.currency}
                icon={<DollarSign className='h-4 w-4' />}
              />
            )}
            {item.tax_rate !== undefined && (
              <InfoRow
                label='Tax Rate'
                value={`${item.tax_rate}%`}
                icon={<Percent className='h-4 w-4' />}
              />
            )}
          </CardContent>
        </Card>

        {/* Physical Properties */}
        {(item.dimensions || item.weight) && (
          <Card className='hover:border-primary/50 border-2 transition-all hover:shadow-md'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-lg'>
                <div className='rounded-full bg-blue-500/10 p-2'>
                  <Ruler className='h-5 w-5 text-blue-600 dark:text-blue-400' />
                </div>
                Physical Properties
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2'>
              {item.dimensions && (
                <>
                  {item.dimensions.length && (
                    <InfoRow
                      label='Length'
                      value={`${item.dimensions.length} ${item.dimensions.unit || ''}`}
                      icon={<Ruler className='h-4 w-4' />}
                    />
                  )}
                  {item.dimensions.width && (
                    <InfoRow
                      label='Width'
                      value={`${item.dimensions.width} ${item.dimensions.unit || ''}`}
                      icon={<Ruler className='h-4 w-4' />}
                    />
                  )}
                  {item.dimensions.height && (
                    <InfoRow
                      label='Height'
                      value={`${item.dimensions.height} ${item.dimensions.unit || ''}`}
                      icon={<Ruler className='h-4 w-4' />}
                    />
                  )}
                </>
              )}
              {item.weight !== undefined && (
                <InfoRow
                  label='Weight'
                  value={`${item.weight} kg`}
                  icon={<Weight className='h-4 w-4' />}
                />
              )}
            </CardContent>
          </Card>
        )}

        {/* Inventory Management */}
        {(item.reorder_point !== undefined ||
          item.reorder_quantity !== undefined ||
          item.safety_stock !== undefined ||
          item.lead_time_days !== undefined) && (
          <Card className='hover:border-primary/50 border-2 transition-all hover:shadow-md'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-lg'>
                <div className='rounded-full bg-orange-500/10 p-2'>
                  <AlertTriangle className='h-5 w-5 text-orange-600 dark:text-orange-400' />
                </div>
                Inventory Management
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2'>
              {item.reorder_point !== undefined && (
                <InfoRow
                  label='Reorder Point'
                  value={item.reorder_point.toString()}
                  icon={<AlertTriangle className='h-4 w-4' />}
                />
              )}
              {item.reorder_quantity !== undefined && (
                <InfoRow
                  label='Reorder Quantity'
                  value={item.reorder_quantity.toString()}
                  icon={<Package className='h-4 w-4' />}
                />
              )}
              {item.safety_stock !== undefined && (
                <InfoRow
                  label='Safety Stock'
                  value={item.safety_stock.toString()}
                  icon={<AlertTriangle className='h-4 w-4' />}
                />
              )}
              {item.lead_time_days !== undefined && (
                <InfoRow
                  label='Lead Time'
                  value={`${item.lead_time_days} days`}
                  icon={<Clock className='h-4 w-4' />}
                />
              )}
            </CardContent>
          </Card>
        )}

        {/* Tracking Options */}
        <Card className='hover:border-primary/50 border-2 transition-all hover:shadow-md'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-lg'>
              <div className='rounded-full bg-purple-500/10 p-2'>
                <Layers className='h-5 w-5 text-purple-600 dark:text-purple-400' />
              </div>
              Tracking Options
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-1'>
            <div className='flex items-center justify-between rounded-lg p-3 transition-colors'>
              <span className='flex items-center gap-2 text-sm font-medium'>
                {item.is_batch_tracked ? (
                  <CheckCircle2 className='h-4 w-4 text-green-500' />
                ) : (
                  <XCircle className='h-4 w-4 text-gray-400' />
                )}
                Batch Tracking
              </span>
              <Badge
                variant={item.is_batch_tracked ? 'default' : 'secondary'}
                className={
                  item.is_batch_tracked ? 'bg-green-500 hover:bg-green-600' : ''
                }
              >
                {item.is_batch_tracked ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>
            <Separator />
            <div className='flex items-center justify-between rounded-lg p-3 transition-colors'>
              <span className='flex items-center gap-2 text-sm font-medium'>
                {item.is_serial_tracked ? (
                  <CheckCircle2 className='h-4 w-4 text-green-500' />
                ) : (
                  <XCircle className='h-4 w-4 text-gray-400' />
                )}
                Serial Tracking
              </span>
              <Badge
                variant={item.is_serial_tracked ? 'default' : 'secondary'}
                className={
                  item.is_serial_tracked
                    ? 'bg-green-500 hover:bg-green-600'
                    : ''
                }
              >
                {item.is_serial_tracked ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notes Section */}
      {item.notes && (
        <Card className='hover:border-primary/50 border-2 transition-all hover:shadow-md'>
          <CardHeader className='pb-3'>
            <CardTitle className='flex items-center gap-2 text-lg'>
              <div className='rounded-full bg-amber-500/10 p-2'>
                <FileText className='h-5 w-5 text-amber-600 dark:text-amber-400' />
              </div>
              Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='bg-muted/30 rounded-lg p-4'>
              <p className='text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap'>
                {item.notes}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

interface InfoRowProps {
  label: string
  value: string
  icon?: React.ReactNode
}

function InfoRow({ label, value, icon }: InfoRowProps) {
  return (
    <div className='group hover:bg-muted/50 flex items-start justify-between gap-4 rounded-lg p-2 transition-colors'>
      <div className='flex items-center gap-2'>
        {icon && (
          <span className='text-muted-foreground group-hover:text-primary transition-colors'>
            {icon}
          </span>
        )}
        <span className='text-muted-foreground text-sm font-medium'>
          {label}
        </span>
      </div>
      <span className='text-sm font-semibold'>{value}</span>
    </div>
  )
}
