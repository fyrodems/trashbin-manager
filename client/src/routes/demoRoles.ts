import { UserType } from '@/types/UserType'

export const demoRoles = [
  { id: UserType.USER, name: 'Mieszkaniec', description: 'Sprawdź własne odpady, karty dostępu, umowy i wnioski.' },
  { id: UserType.OFFICIAL, name: 'Urzędnik', description: 'Przejrzyj kolejki wniosków, mieszkańców i altany w zakresie urzędu.' },
  { id: UserType.SUPER_OFFICIAL, name: 'Superurzędnik', description: 'Przejrzyj kolejki wniosków i listę urzędników w swoim zakresie.' },
  { id: UserType.COMPANY, name: 'Firma', description: 'Zobacz raporty odpadów, altany, umowy i zamówienia kart.' },
  { id: UserType.HOUSING_ASSOCIATION, name: 'Spółdzielnia', description: 'Przejrzyj statystyki, lokatorów, altany i przypisania kart.' },
  { id: UserType.ADMIN, name: 'Administrator', description: 'Przejrzyj zamówienia kart, altany, właścicieli i konta.' },
] as const
