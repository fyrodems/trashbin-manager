import { ApplicationStatus } from '@/types/Status'

const reverseArray = (array: any[]) => {
  if (Array.isArray(array)) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return array.slice().reverse()
  }

  return []
}

import { statusLabel } from './statusPresentation'
import { formatDate } from './formatters'

const generateTypeLabel = (typeID: number) => {
  switch (typeID) {
    case 16: {
      return 'Wniosek o nową kartę'
    }

    case 17: {
      return 'Dodanie adresu'
    }

    case 18: {
      return 'Usunięcie adresu'
    }

    case 19: {
      return 'Edycja adresu'
    }

    case 20: {
      return 'Dodanie altany do karty'
    }

    case 21: {
      return 'Edycja danych personalnych'
    }

    case 22: {
      return 'Blokada karty'
    }

    case 23: {
      return 'Usunięcie dostępu do altany'
    }

    default: {
      return ''
    }
  }
}

const generateDateLabel = formatDate

const generateAddressTypeLabel = (inputAddress: number) => {
  switch (inputAddress) {
    case 1: {
      return 'korespondencyjnego'
    }

    case 2: {
      return 'zamieszkania'
    }

    case 3: {
      return 'zameldowania'
    }

    default: {
      return ''
    }
  }
}

const isChecked = (statusID: number) =>
  statusID === ApplicationStatus.REJECTED ||
  statusID === ApplicationStatus.APPROVED

export {
  reverseArray,
  statusLabel,
  generateTypeLabel,
  generateDateLabel,
  generateAddressTypeLabel,
  isChecked,
}
