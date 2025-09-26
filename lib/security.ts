// In a real application, you would use a proper password hashing library like bcrypt
// This is a simplified mock implementation for demonstration purposes

export async function hash(password: string): Promise<string> {
  // In a real app, use bcrypt or argon2
  // This is a mock implementation
  return `$2a$10$${Buffer.from(password).toString("base64")}`
}

export async function compare(password: string, hashedPassword: string): Promise<boolean> {
  // In a real app, use bcrypt or argon2
  // This is a mock implementation
  const storedHash = hashedPassword.split("$")[3]
  const passwordBase64 = Buffer.from(password).toString("base64")
  return storedHash === passwordBase64
}

// Generate a secure random token
export function generateToken(length = 32): string {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  let token = ""

  // In a real app, use crypto.randomBytes
  for (let i = 0; i < length; i++) {
    token += characters.charAt(Math.floor(Math.random() * characters.length))
  }

  return token
}

// Sanitize user input to prevent XSS
export function sanitizeInput(input: string): string {
  return input.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;")
}

// Validate email format
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Validate password strength
export function isStrongPassword(password: string): { isValid: boolean; message: string } {
  if (password.length < 8) {
    return { isValid: false, message: "Password must be at least 8 characters long" }
  }

  if (!/[A-Z]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one uppercase letter" }
  }

  if (!/[a-z]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one lowercase letter" }
  }

  if (!/[0-9]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one number" }
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one special character" }
  }

  return { isValid: true, message: "Password is strong" }
}
