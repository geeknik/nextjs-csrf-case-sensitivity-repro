import { testCsrfAction } from './actions'

export default function Page() {
  return (
    <main style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1>CSRF Case Sensitivity Vulnerability Reproduction</h1>

      <div style={{
        background: '#f0f0f0',
        padding: '1rem',
        borderRadius: '4px',
        marginBottom: '2rem'
      }}>
        <h2>Issue Description</h2>
        <p>
          Next.js Server Actions CSRF protection performs case-sensitive hostname
          comparison, violating RFC 1123 which mandates hostnames are case-insensitive.
        </p>
        <p>
          <strong>Root Cause:</strong> The <code>Origin</code> header is normalized
          to lowercase by JavaScript's URL API, but the <code>Host</code> or{' '}
          <code>x-forwarded-host</code> headers preserve their original case.
        </p>
      </div>

      <div style={{
        background: '#fff3cd',
        padding: '1rem',
        borderRadius: '4px',
        marginBottom: '2rem',
        border: '1px solid #ffc107'
      }}>
        <h3>Reproduction Steps</h3>
        <ol>
          <li>Deploy this app with a hostname containing uppercase letters (e.g., <code>Example.com</code>)</li>
          <li>Configure reverse proxy to set <code>x-forwarded-host: Example.com</code></li>
          <li>Browser sends <code>Origin: http://example.com</code> (lowercase, per browser behavior)</li>
          <li>Next.js compares: <code>"example.com" !== "Example.com"</code> → CSRF block!</li>
        </ol>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h3>Test the Server Action</h3>
        <p>
          This form submits to a Server Action. In production with a mixed-case hostname,
          this would fail with "Invalid Server Actions request" error.
        </p>

        <form action={testCsrfAction}>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="message" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Test Message:
            </label>
            <input
              type="text"
              id="message"
              name="message"
              defaultValue="Testing CSRF protection"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ccc',
                borderRadius: '4px'
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              background: '#0070f3',
              color: 'white',
              padding: '0.75rem 1.5rem',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            Submit Server Action
          </button>
        </form>
      </div>

      <div style={{
        background: '#e7f3ff',
        padding: '1rem',
        borderRadius: '4px',
        fontSize: '0.9rem'
      }}>
        <h3>Testing with curl</h3>
        <p>To test the vulnerability directly:</p>
        <pre style={{
          background: '#1e1e1e',
          color: '#d4d4d4',
          padding: '1rem',
          borderRadius: '4px',
          overflow: 'auto'
        }}>
{`# Start the server
npm run dev

# In another terminal, test with mixed-case headers:
curl -X POST http://localhost:3000 \\
  -H "Origin: http://example.com" \\
  -H "x-forwarded-host: Example.com" \\
  -H "Content-Type: application/json" \\
  -H "Next-Action: <action-id>" \\
  -d '{}'

# Expected: CSRF block due to case mismatch
# "example.com" !== "Example.com"`}
        </pre>
      </div>
    </main>
  )
}
