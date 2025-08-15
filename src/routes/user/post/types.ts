import { UpsertUserRecord } from 'data/user'
import { User } from 'type/entity'

export type UserPostBody = {
    record: UpsertUserRecord
}

export type UserPostParams = {
    record: UpsertUserRecord
}

export type UserPostResponse =
    | {
          meta: UserPostParams
          data: User[]
      }
    | {
          error: string
          details?: any
      }
