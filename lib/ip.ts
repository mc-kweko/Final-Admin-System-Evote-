import { NextRequest } from "next/server"

export function getValidIpAddress(request: NextRequest): string {
  // Try multiple headers for different deployment scenarios
  let ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 
                  request.headers.get('x-real-ip') || 
                  request.headers.get('cf-connecting-ip') || 
                  '127.0.0.1'
  
  // Validate IP address format (basic check)
  if (!ipAddress.includes('.') && !ipAddress.includes(':')) {
    ipAddress = '127.0.0.1'
  }
  
  return ipAddress
}
