import {
    DatabaseKeys,
    IncludeDatabaseDates,
    OptionalId,
    User,
} from 'type/entity'

export type DatabaseUser = DatabaseKeys<IncludeDatabaseDates<User>>

export const formatFromDatabase = (
    user: DatabaseUser
): IncludeDatabaseDates<User> => {
    const newUser: IncludeDatabaseDates<User> & DatabaseUser = {
        ...user,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
        deletedAt: user.deleted_at,
    }
    delete (newUser as any).total_count
    delete (newUser as any).created_at
    delete (newUser as any).updated_at
    delete (newUser as any).deleted_at
    return newUser
}

export type UpsertUserRecord = OptionalId<User> & {
    permissions?: string[]
    password?: string
}

export * from './list'
export * from './upsert'
export * from './remove'
