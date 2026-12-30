import { useWriteAllowed } from '@/auth/WriteOnly'
import { SandboxInlineAction } from '@/components/ui/SandboxInlineAction'
import { useMutation, useQuery } from '@apollo/client'
import { useState } from 'react'
import { App, Button } from 'antd'
import { Form } from 'react-final-form'
import { type HousingAssociationOperationsProps } from '../interfaces'
import { graphql } from '@/gql'
import { Select } from '@/components/domains/common/Select'
import { FormModal } from '@/components/domains/common/FormModal'

const findOccupantsQuery = graphql(`
  query CompanyOccupantsGets {
    company {
      occupants {
        get {
          users_ID
          users_login
          users_name
          users_identificationNumber
          users_phoneNumber
          users_statusID
          connection_ID
          addresses {
            usersAddress_ID
            usersAddress_userID
            usersAddress_street
            usersAddress_houseNumber
            usersAddress_apartamentNumber
            usersAddress_postCode
            usersAddress_city
            usersAddress_typeID
            usersAddress_communityID
            usersAddress_statusID
          }
        }
      }
    }
  }
`)

const addUserToCardMutation = graphql(`
  mutation CompanyCardsRentAdd($props: CompanyCardsRentAddMutationProps!) {
    company {
      cardsRent {
        add(props: $props) {
          status {
            message
          }
        }
      }
    }
  }
`)

const HousingAssociationAddOccupantAccessImplementation: React.FC<
  HousingAssociationOperationsProps
> = ({ cardID, userID, refetchUserData }) => {
  const { data } = useQuery(findOccupantsQuery)
  const [addUser] = useMutation(addUserToCardMutation)
  const { message } = App.useApp()
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const occupants =
    data?.company?.occupants?.get?.filter(
      (occupant): occupant is NonNullable<typeof occupant> => occupant != null
    ) ?? []

  const addUserToCard = async (values: { userID?: string }) => {
    if (!cardID || !values.userID || !Number.isInteger(Number(values.userID))) {
      return message.error('Użytkownik nie może zostać dodany')
    }

    const { data } = await addUser({
      variables: {
        props: {
          cardID,
          userID: Number(values.userID),
        },
      },
    })

    await refetchUserData()
    setIsModalOpen(false)

    const status = data?.company?.cardsRent?.add?.status.message
    await (status === 'Error'
      ? message.error('Użytkownik nie może zostać dodany')
      : message.success('Dodano dostęp użytkownikowi'))
  }

  const selectOptions = occupants.map((occupant) => ({
    label: occupant.users_name,
    value: String(occupant.users_ID),
  }))

  const formNode = (
    <Form onSubmit={addUserToCard}>
      {({ handleSubmit }) => (
        <form onSubmit={handleSubmit}>
          <Select
            name="userID"
            selectOptions={selectOptions}
            placeholder="Wybierz użytkownika"
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button htmlType="submit" type="primary">
              Przypisz użytkownika
            </Button>
          </div>
        </form>
      )}
    </Form>
  )

  if (userID !== null) {
    return null
  }

  return (
    <FormModal
      popupTitle={'Dodaj dostęp użytkownikowi do karty dostępu'}
      formNode={formNode}
      buttonContent={'Dodaj dostęp użytkownikowi'}
      isModalOpen={isModalOpen}
      setIsModalOpen={setIsModalOpen}
    />
  )
}

export function HousingAssociationAddOccupantAccess(props: HousingAssociationOperationsProps) {
  const local = useWriteAllowed()
  return local ? <HousingAssociationAddOccupantAccessImplementation {...props} /> : <SandboxInlineAction kind="LEND_CARD" label="Przypisz kartę lokatorowi" title="Wypożycz kartę lokatorowi" fields={{id:props.cardID}} field="targetId" fieldLabel="Wybierz lokatora" after={props.refetchUserData} primary />
}
