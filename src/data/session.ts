import { Session } from 'type/auth'
import { DatabaseKeys } from 'type/entity'
import {
    convertIfPostgresError,
    createPostgresClient,
    validateUpsertParams,
} from '.'

type DatabaseSession = DatabaseKeys<Session>

const formatFromDatabase = (session: DatabaseSession): Session => {
    const newUser: Session & DatabaseSession = {
        ...session,
        userId: session.user_id,
        createdAt: session.created_at,
        expiresAt: session.expires_at,
        usedAt: session.used_at,
        deletedAt: session.deleted_at,
    }
    delete (newUser as any).user_id
    delete (newUser as any).created_at
    delete (newUser as any).expires_at
    delete (newUser as any).used_at
    delete (newUser as any).deleted_at
    return newUser
}

export const getUserRefreshTokens = async ({
    userId,
}: {
    userId: number
}): Promise<{ data: Session[] }> => {
    const sql = createPostgresClient()

    const query = await sql<DatabaseSession[]>`
        SELECT * FROM session WHERE user_id = ${userId} AND deleted_at IS NULL;
    `
    sql.end()

    return { data: query.map(formatFromDatabase) }
}

export const validateSession = async ({
    token,
    userId,
}: {
    token: string
    userId: number
}) => {
    const sql = createPostgresClient()

    // TODO: It would be good to see if the token was already used, but we would need to implement separate sessions for each device for that and I don't want to take the time to do that right now.
    const query = await sql<DatabaseSession[]>`
        SELECT * FROM session
        WHERE token = ${token} AND user_id = ${userId} AND deleted_at IS NULL;
    `
    sql.end()

    if (query.length === 0) {
        return null
    }

    const session = formatFromDatabase(query[0])

    if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
        return null
    }

    return session
}

export const upsert = async ({
    record,
}: {
    record: Pick<Session, 'token' | 'userId' | 'expiresAt' | 'usedAt'>
}): Promise<Session> => {
    try {
        validateUpsertParams(record)

        const sql = createPostgresClient()

        const query = await sql<DatabaseSession[]>`
            INSERT INTO session (
                token,
                user_id,
                expires_at,
                used_at
            ) VALUES (
                ${record.token},
                ${record.userId},
                ${record.expiresAt},
                ${record.usedAt ?? sql`DEFAULT`}
            )
            ON CONFLICT (token) DO UPDATE SET
                user_id = EXCLUDED.user_id,
                created_at = EXCLUDED.created_at,
                expires_at = EXCLUDED.expires_at,
                used_at = EXCLUDED.used_at,
                deleted_at = EXCLUDED.deleted_at
            RETURNING *;
        `
        sql.end()

        return formatFromDatabase(query[0])
    } catch (error) {
        convertIfPostgresError(error)
        console.error('Error upserting session:', error)
        throw error
    }
}
