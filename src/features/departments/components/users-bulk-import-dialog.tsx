'use client'

import { useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
} from 'lucide-react'
import { toast } from 'sonner'

import { sleep } from '@/lib/utils'
import { useDialog } from '@/context/dialog-context'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type UsersBulkImportDialogProps = {
  dialogId?: string
}

export function UsersBulkImportDialog({
  dialogId,
}: UsersBulkImportDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadComplete, setUploadComplete] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Validate file type
      const validTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ]
      if (
        !validTypes.includes(selectedFile.type) &&
        !selectedFile.name.endsWith('.csv') &&
        !selectedFile.name.endsWith('.xlsx')
      ) {
        toast.error('Please upload a valid CSV or Excel file')
        return
      }
      setFile(selectedFile)
      setUploadComplete(false)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first')
      return
    }

    setUploading(true)
    setUploadProgress(0)

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval)
          return prev
        }
        return prev + 5
      })
    }, 100)

    try {
      await sleep(2000)
      setUploadProgress(100)
      setUploadComplete(true)
      toast.success(`Successfully imported users from ${file.name}`)

      // Reset after a delay
      setTimeout(() => {
        handleClose()
      }, 1500)
    } catch (error) {
      toast.error('Failed to import users')
    } finally {
      setUploading(false)
      clearInterval(interval)
    }
  }

  const handleDownloadTemplate = () => {
    // Create a sample CSV template
    const csvContent =
      'First Name,Last Name,Username,Email,Phone Number,Role\nJohn,Doe,john_doe,john.doe@example.com,+1234567890,Admin\nJane,Smith,jane_smith,jane.smith@example.com,+0987654321,Operator'
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'user_import_template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
    toast.success('Template downloaded successfully')
  }

  const handleClose = () => {
    setFile(null)
    setUploading(false)
    setUploadProgress(0)
    setUploadComplete(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    // Close the dialog
    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }
  }

  return (
    <>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <Upload size={20} />
            Bulk Import Users
          </DialogTitle>
          <DialogDescription>
            Import multiple users at once using a CSV or Excel file
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          <Alert>
            <AlertCircle className='h-4 w-4' />
            <AlertTitle>Template Required</AlertTitle>
            <AlertDescription>
              Download the template file to ensure your data is formatted
              correctly
            </AlertDescription>
          </Alert>

          <Button
            variant='outline'
            className='w-full'
            onClick={handleDownloadTemplate}
          >
            <Download className='mr-2 h-4 w-4' />
            Download CSV Template
          </Button>

          <div className='space-y-2'>
            <label
              htmlFor='file-upload'
              className='text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
            >
              Select File
            </label>
            <div className='flex items-center gap-2'>
              <input
                ref={fileInputRef}
                id='file-upload'
                type='file'
                accept='.csv,.xlsx,.xls'
                onChange={handleFileSelect}
                className='hidden'
              />
              <Button
                variant='outline'
                className='w-full'
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <FileSpreadsheet className='mr-2 h-4 w-4' />
                {file ? file.name : 'Choose CSV or Excel file'}
              </Button>
            </div>
          </div>

          {uploading && (
            <div className='space-y-2'>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Uploading...</span>
                <span className='font-medium'>{uploadProgress}%</span>
              </div>
              <div className='bg-secondary relative h-2 w-full overflow-hidden rounded-full'>
                <div
                  className='bg-primary h-full transition-all duration-300 ease-in-out'
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {uploadComplete && (
            <Alert className='border-green-500/50 bg-green-50 dark:bg-green-950/20'>
              <CheckCircle2 className='h-4 w-4 text-green-600' />
              <AlertTitle className='text-green-800 dark:text-green-400'>
                Import Successful
              </AlertTitle>
              <AlertDescription className='text-green-700 dark:text-green-300'>
                Users have been imported successfully
              </AlertDescription>
            </Alert>
          )}

          <div className='border-border bg-muted/50 space-y-1 rounded-md border p-3 text-sm'>
            <p className='font-medium'>Import Guidelines:</p>
            <ul className='text-muted-foreground list-inside list-disc space-y-1'>
              <li>File must be in CSV or Excel format</li>
              <li>Maximum file size: 5MB</li>
              <li>Email addresses must be unique</li>
              <li>Required fields: First Name, Last Name, Email</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={handleClose} disabled={uploading}>
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!file || uploading || uploadComplete}
          >
            <Upload className='mr-2 h-4 w-4' />
            {uploading ? 'Importing...' : 'Import Users'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
