import { toast } from 'sonner'

export function handleServerError(error: unknown) {
  // eslint-disable-next-line no-console
  console.log(error)

  let errMsg = 'Something went wrong!'
  let errCode = 'UNKNOWN_ERROR'
  if (
    error &&
    typeof error === 'object' &&
    'status' in error &&
    Number(error.status) === 204
  ) {
    errMsg = 'Content not found.'
  }

  if ((error as any).error) {
    errMsg = (error as any).error.message
    errCode = (error as any).error.code ?? 'UNKNOWN_ERROR'
  }

  toast.error(errCode, {
    description: errMsg,
  })
}
