/**
 * Test script to demonstrate CSRF case sensitivity vulnerability
 *
 * This script simulates the internal Next.js CSRF check to show
 * how case-sensitive comparison causes false positives.
 */

// Simulates how Next.js extracts the origin domain
function extractOriginDomain(originHeader) {
  if (typeof originHeader === 'string' && originHeader !== 'null') {
    // URL API always normalizes hostname to lowercase
    return new URL(originHeader).host
  }
  return undefined
}

// Simulates how Next.js parseHostHeader works (preserves case)
function parseHostHeader(headers) {
  const forwardedHostHeader = headers['x-forwarded-host']
  const forwardedHostHeaderValue =
    Array.isArray(forwardedHostHeader)
      ? forwardedHostHeader[0]
      : forwardedHostHeader?.split(',')?.[0]?.trim()
  const hostHeader = headers['host']

  return forwardedHostHeaderValue
    ? { type: 'x-forwarded-host', value: forwardedHostHeaderValue }
    : hostHeader
      ? { type: 'host', value: hostHeader }
      : undefined
}

// Test cases
const testCases = [
  {
    name: 'Case 1: Mixed case - FALSE POSITIVE',
    headers: {
      'origin': 'http://Example.com',
      'x-forwarded-host': 'Example.com',
    },
    expectedMatch: true,
    description: 'Same origin with capital E - should match but FAILS due to case sensitivity'
  },
  {
    name: 'Case 2: Lowercase - Works correctly',
    headers: {
      'origin': 'http://example.com',
      'x-forwarded-host': 'example.com',
    },
    expectedMatch: true,
    description: 'All lowercase - matches correctly'
  },
  {
    name: 'Case 3: Different origins - Correctly blocked',
    headers: {
      'origin': 'http://attacker.com',
      'x-forwarded-host': 'example.com',
    },
    expectedMatch: false,
    description: 'Different origins - correctly identifies CSRF attack'
  },
  {
    name: 'Case 4: Corporate branding - FALSE POSITIVE',
    headers: {
      'origin': 'http://company.com',
      'x-forwarded-host': 'Company.com',
    },
    expectedMatch: true,
    description: 'Corporate sites often use branded capitalization - FAILS'
  },
  {
    name: 'Case 5: All caps - FALSE POSITIVE',
    headers: {
      'origin': 'http://ibm.com',
      'x-forwarded-host': 'IBM.COM',
    },
    expectedMatch: true,
    description: 'All caps hostname (IBM, HP, etc.) - FAILS'
  }
]

console.log('='.repeat(80))
console.log('CSRF CASE SENSITIVITY VULNERABILITY DEMONSTRATION')
console.log('='.repeat(80))
console.log()
console.log('RFC 1123 states: "Hostnames are case-insensitive"')
console.log('However, Next.js performs case-sensitive comparison.')
console.log()

let failedCases = 0

testCases.forEach((testCase, index) => {
  console.log(`\nTest ${index + 1}: ${testCase.name}`)
  console.log('-'.repeat(80))

  const originDomain = extractOriginDomain(testCase.headers.origin)
  const host = parseHostHeader(testCase.headers)
  const actualMatch = originDomain === host?.value

  console.log(`Origin header:          ${testCase.headers.origin}`)
  console.log(`x-forwarded-host:       ${testCase.headers['x-forwarded-host']}`)
  console.log()
  console.log(`Extracted originDomain: "${originDomain}"  (lowercase by URL API)`)
  console.log(`Parsed host.value:      "${host?.value}"  (preserves original case)`)
  console.log()
  console.log(`Comparison: "${originDomain}" === "${host?.value}"`)
  console.log(`Result: ${actualMatch ? 'MATCH' : 'NO MATCH'}`)
  console.log()
  console.log(`Expected: ${testCase.expectedMatch ? 'MATCH' : 'NO MATCH'}`)
  console.log(`Description: ${testCase.description}`)

  if (actualMatch !== testCase.expectedMatch) {
    console.log()
    console.log('❌ BUG: Result does not match expected behavior!')
    console.log('   This is a false positive that breaks legitimate requests.')
    failedCases++
  } else if (testCase.expectedMatch && actualMatch) {
    console.log()
    console.log('✅ Working correctly')
  } else {
    console.log()
    console.log('✅ Correctly blocked')
  }
})

console.log()
console.log('='.repeat(80))
console.log(`SUMMARY: ${failedCases} out of ${testCases.length} test cases show the bug`)
console.log('='.repeat(80))
console.log()

if (failedCases > 0) {
  console.log('IMPACT:')
  console.log('- Applications with uppercase letters in hostname will FAIL CSRF checks')
  console.log('- Legitimate same-origin requests will be blocked')
  console.log('- This violates RFC 1123 hostname case-insensitivity requirement')
  console.log()
  console.log('AFFECTED EXAMPLES:')
  console.log('- Company.com, MyApp.io, GetStarted.app')
  console.log('- Corporate brands: IBM.com, HP.com, Apple.com')
  console.log('- Any deployment with mixed-case hostname')
  console.log()
  process.exit(1)
} else {
  console.log('✅ No bugs detected (but this should not happen with current Next.js!)')
  process.exit(0)
}
