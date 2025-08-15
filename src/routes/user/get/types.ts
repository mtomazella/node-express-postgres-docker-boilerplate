import { IncludeDatabaseDates, User } from 'type/entity'
import { ActivationStatusFilter, StringList } from 'type/general'

export type GeneralFuzzyField =
    | 'name'
    | 'role'
    | 'email'

export type UserGetRequest = {
    id?: string
    fuzzyName?: string
    fuzzyRole?: string
    fuzzyEmail?: string
    generalFuzzyValue?: string
    generalFuzzyFields?: StringList<GeneralFuzzyField>
    includePermissions?: string
    activationStatus?: ActivationStatusFilter
    page?: number
    limit?: number
}

export type UserGetParams = {
    id?: number
    generalFuzzy: {
        value?: string
        fields?: GeneralFuzzyField[]
    }
    fuzzy: {
        name?: string
        role?: string
        email?: string
    }
    includePermissions?: boolean
    itemActivationStatus: ActivationStatusFilter
    activationStatus: ActivationStatusFilter
    page: number
    limit: number
}

export type UserGetResponse =
    | {
          meta: UserGetParams
          count: {
              total: number
              page: number
          }
          data: IncludeDatabaseDates<User>[]
      }
    | {
          error: string
      }
