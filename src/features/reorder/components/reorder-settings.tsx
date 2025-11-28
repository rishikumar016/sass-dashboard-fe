import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Settings as SettingsIcon,
  Bell,
  Clock,
  Package,
  Edit,
  Save,
  AlertTriangle,
} from 'lucide-react'

interface ItemReorderConfig {
  item_id: string
  item_name: string
  reorder_point: number
  safety_stock: number
  lead_time_days: number
  auto_alert: boolean
}

interface ReorderSettingsProps {
  itemConfigs?: ItemReorderConfig[]
  onSaveGlobal?: (settings: any) => void
  onSaveItem?: (itemId: string, config: ItemReorderConfig) => void
}

export function ReorderSettings({
  itemConfigs = [],
  onSaveGlobal,
  onSaveItem,
}: ReorderSettingsProps) {
  const [globalSettings, setGlobalSettings] = useState({
    auto_check_enabled: true,
    check_frequency_hours: 24,
    auto_alert_enabled: true,
    critical_threshold: 50,
    high_threshold: 75,
    medium_threshold: 90,
    notification_emails: 'inventory@company.com',
  })

  const [editingItem, setEditingItem] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<Partial<ItemReorderConfig>>({})

  const handleEditItem = (item: ItemReorderConfig) => {
    setEditingItem(item.item_id)
    setEditValues(item)
  }

  const handleSaveItem = () => {
    if (editingItem && editValues) {
      onSaveItem?.(editingItem, editValues as ItemReorderConfig)
      setEditingItem(null)
      setEditValues({})
    }
  }

  const handleCancelEdit = () => {
    setEditingItem(null)
    setEditValues({})
  }

  return (
    <div className='space-y-6'>
      {/* Global Settings */}
      <Card className='border-2'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <SettingsIcon className='h-5 w-5' />
            Global Reorder Settings
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-6'>
          {/* Auto Check Settings */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <div className='space-y-0.5'>
                <Label className='text-base'>Automatic Reorder Check</Label>
                <p className='text-sm text-muted-foreground'>
                  Automatically check stock levels and generate alerts
                </p>
              </div>
              <Switch
                checked={globalSettings.auto_check_enabled}
                onCheckedChange={(checked) =>
                  setGlobalSettings({ ...globalSettings, auto_check_enabled: checked })
                }
              />
            </div>

            {globalSettings.auto_check_enabled && (
              <div className='space-y-2 pl-4'>
                <Label htmlFor='check_frequency'>Check Frequency (hours)</Label>
                <Select
                  value={globalSettings.check_frequency_hours.toString()}
                  onValueChange={(value) =>
                    setGlobalSettings({
                      ...globalSettings,
                      check_frequency_hours: parseInt(value),
                    })
                  }
                >
                  <SelectTrigger id='check_frequency' className='w-[200px]'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='6'>Every 6 hours</SelectItem>
                    <SelectItem value='12'>Every 12 hours</SelectItem>
                    <SelectItem value='24'>Daily</SelectItem>
                    <SelectItem value='48'>Every 2 days</SelectItem>
                    <SelectItem value='168'>Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <Separator />

          {/* Alert Settings */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <div className='space-y-0.5'>
                <Label className='text-base'>Automatic Alert Generation</Label>
                <p className='text-sm text-muted-foreground'>
                  Generate alerts when items fall below reorder point
                </p>
              </div>
              <Switch
                checked={globalSettings.auto_alert_enabled}
                onCheckedChange={(checked) =>
                  setGlobalSettings({ ...globalSettings, auto_alert_enabled: checked })
                }
              />
            </div>
          </div>

          <Separator />

          {/* Priority Thresholds */}
          <div className='space-y-4'>
            <div>
              <Label className='text-base'>Priority Thresholds</Label>
              <p className='text-sm text-muted-foreground'>
                Set stock percentage thresholds for alert priorities (% of reorder
                point)
              </p>
            </div>

            <div className='grid gap-4 md:grid-cols-3'>
              <div className='space-y-2'>
                <Label htmlFor='critical'>
                  <AlertTriangle className='mr-1 inline h-4 w-4 text-red-600' />
                  Critical (below)
                </Label>
                <div className='flex items-center gap-2'>
                  <Input
                    id='critical'
                    type='number'
                    min={0}
                    max={100}
                    value={globalSettings.critical_threshold}
                    onChange={(e) =>
                      setGlobalSettings({
                        ...globalSettings,
                        critical_threshold: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                  <span className='text-sm text-muted-foreground'>%</span>
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='high'>
                  <AlertTriangle className='mr-1 inline h-4 w-4 text-orange-600' />
                  High (below)
                </Label>
                <div className='flex items-center gap-2'>
                  <Input
                    id='high'
                    type='number'
                    min={0}
                    max={100}
                    value={globalSettings.high_threshold}
                    onChange={(e) =>
                      setGlobalSettings({
                        ...globalSettings,
                        high_threshold: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                  <span className='text-sm text-muted-foreground'>%</span>
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='medium'>
                  <AlertTriangle className='mr-1 inline h-4 w-4 text-yellow-600' />
                  Medium (below)
                </Label>
                <div className='flex items-center gap-2'>
                  <Input
                    id='medium'
                    type='number'
                    min={0}
                    max={100}
                    value={globalSettings.medium_threshold}
                    onChange={(e) =>
                      setGlobalSettings({
                        ...globalSettings,
                        medium_threshold: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                  <span className='text-sm text-muted-foreground'>%</span>
                </div>
              </div>
            </div>

            <div className='rounded-lg bg-muted p-3 text-xs text-muted-foreground'>
              <strong>Example:</strong> If Critical = 50%, items with stock below 50% of
              their reorder point will be marked as Critical priority.
            </div>
          </div>

          <Separator />

          {/* Notification Settings */}
          <div className='space-y-2'>
            <Label htmlFor='emails'>
              <Bell className='mr-1 inline h-4 w-4' />
              Notification Emails
            </Label>
            <Input
              id='emails'
              type='email'
              placeholder='email1@company.com, email2@company.com'
              value={globalSettings.notification_emails}
              onChange={(e) =>
                setGlobalSettings({
                  ...globalSettings,
                  notification_emails: e.target.value,
                })
              }
            />
            <p className='text-xs text-muted-foreground'>
              Comma-separated list of emails to receive reorder alerts
            </p>
          </div>

          <Button onClick={() => onSaveGlobal?.(globalSettings)} className='w-full'>
            <Save className='mr-2 h-4 w-4' />
            Save Global Settings
          </Button>
        </CardContent>
      </Card>

      {/* Per-Item Configuration */}
      <Card className='border-2'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Package className='h-5 w-5' />
            Per-Item Reorder Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='rounded-md border'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className='text-center'>Reorder Point</TableHead>
                  <TableHead className='text-center'>Safety Stock</TableHead>
                  <TableHead className='text-center'>Lead Time (days)</TableHead>
                  <TableHead className='text-center'>Auto Alert</TableHead>
                  <TableHead className='text-center'>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {itemConfigs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className='h-24 text-center'>
                      <div className='flex flex-col items-center justify-center py-8'>
                        <Package className='mb-2 h-12 w-12 text-muted-foreground/50' />
                        <p className='text-sm text-muted-foreground'>
                          No item configurations found
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  itemConfigs.map((item) => (
                    <TableRow key={item.item_id}>
                      <TableCell className='font-medium'>{item.item_name}</TableCell>
                      <TableCell className='text-center'>
                        {editingItem === item.item_id ? (
                          <Input
                            type='number'
                            value={editValues.reorder_point ?? item.reorder_point}
                            onChange={(e) =>
                              setEditValues({
                                ...editValues,
                                reorder_point: parseInt(e.target.value) || 0,
                              })
                            }
                            className='w-20'
                          />
                        ) : (
                          item.reorder_point
                        )}
                      </TableCell>
                      <TableCell className='text-center'>
                        {editingItem === item.item_id ? (
                          <Input
                            type='number'
                            value={editValues.safety_stock ?? item.safety_stock}
                            onChange={(e) =>
                              setEditValues({
                                ...editValues,
                                safety_stock: parseInt(e.target.value) || 0,
                              })
                            }
                            className='w-20'
                          />
                        ) : (
                          item.safety_stock
                        )}
                      </TableCell>
                      <TableCell className='text-center'>
                        {editingItem === item.item_id ? (
                          <Input
                            type='number'
                            value={editValues.lead_time_days ?? item.lead_time_days}
                            onChange={(e) =>
                              setEditValues({
                                ...editValues,
                                lead_time_days: parseInt(e.target.value) || 0,
                              })
                            }
                            className='w-20'
                          />
                        ) : (
                          item.lead_time_days
                        )}
                      </TableCell>
                      <TableCell className='text-center'>
                        {editingItem === item.item_id ? (
                          <Switch
                            checked={editValues.auto_alert ?? item.auto_alert}
                            onCheckedChange={(checked) =>
                              setEditValues({ ...editValues, auto_alert: checked })
                            }
                          />
                        ) : item.auto_alert ? (
                          <Badge className='bg-green-500/10 text-green-600'>On</Badge>
                        ) : (
                          <Badge variant='secondary'>Off</Badge>
                        )}
                      </TableCell>
                      <TableCell className='text-center'>
                        {editingItem === item.item_id ? (
                          <div className='flex justify-center gap-2'>
                            <Button size='sm' onClick={handleSaveItem}>
                              <Save className='h-4 w-4' />
                            </Button>
                            <Button
                              size='sm'
                              variant='outline'
                              onClick={handleCancelEdit}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size='sm'
                            variant='ghost'
                            onClick={() => handleEditItem(item)}
                          >
                            <Edit className='h-4 w-4' />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
