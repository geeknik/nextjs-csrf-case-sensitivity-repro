'use server'

/**
 * Server Action to demonstrate CSRF case sensitivity issue
 * This action will be protected by Next.js CSRF validation
 */
export async function testCsrfAction(formData: FormData) {
  const message = formData.get('message') as string

  return {
    success: true,
    message: `Server Action executed successfully with: ${message}`,
    timestamp: new Date().toISOString(),
  }
}
