import { AxiosError } from 'axios'
import { ResponseErrorInfo } from 'client/types.gen'
import { toast } from 'sonner'

export function handleServerError(error: unknown) {
  // eslint-disable-next-line no-console
  console.log(error)

  let errMsg = 'Something went wrong!'
  if (
    error &&
    typeof error === 'object' &&
    'status' in error &&
    Number(error.status) === 204
  ) {
    errMsg = 'Content not found.'
  }

  if (error instanceof AxiosError && error.response?.status === 401) {
    errMsg = error?.response?.data?.error?.message || 'Something went wrong!'
  }

  toast.error(
    (error as AxiosError<{ error: ResponseErrorInfo }>)?.response?.data?.error
      ?.message || errMsg
  )
}
