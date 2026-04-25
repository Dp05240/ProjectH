export const getFirstName = (fullName: string): string => {
  return fullName.split(' ')[0] ?? fullName
}

export const getRoleHome = (role: string): string => {
  switch (role) {
    case 'property_manager': return '/pm/dashboard'
    case 'inspector': return '/inspector/dashboard'
    case 'contractor': return '/contractor/dashboard'
    default: return '/login'
  }
}
