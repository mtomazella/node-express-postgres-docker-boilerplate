import config from 'config/index'
import { DatabaseUser, formatFromDatabase, UpsertUserRecord } from '.'
import {
    convertIfPostgresError,
    createPostgresClient,
    validateUpsertParams,
} from '..'
import { list } from './list'
import bcrypt from 'bcrypt'

export const upsert = async ({ record }: { record: UpsertUserRecord }) => {
    try {
        validateUpsertParams(record)

        type DatabasePermission = {
            permissionid: string
        }

        const sql = createPostgresClient()

        const { user, deletedPermissions, insertedPermissions } =
            await sql.begin(async (sql) => {
                const currentUser = record.id
                    ? ((
                          await list({
                              id: record.id,
                              page: 1,
                              limit: 1,
                              includePermissions: true,
                              includePassword: true,
                              activationStatus: 'all',
                          })
                      )?.data?.[0] ?? null)
                    : null

                const permissionsToDelete =
                    record.permissions !== undefined
                        ? (currentUser?.permissions ?? []).filter(
                              (permission: string) =>
                                  !record.permissions?.includes(permission)
                          )
                        : []

                const permissionsToInsert =
                    record.permissions !== undefined
                        ? (record.permissions ?? []).filter(
                              (permission) =>
                                  !(currentUser?.permissions ?? []).includes(
                                      permission
                                  )
                          )
                        : []

                const upsertUserRecord = {
                    ...record,
                    password: record.password
                        ? (bcrypt.hashSync(
                              record.password,
                              config.auth.hashSaltRounds
                          ) ?? currentUser?.password)
                        : currentUser?.password,
                }
                const user = await sql`
                    INSERT INTO users ${sql(
                        upsertUserRecord,
                        ...(['id', 'name', 'role', 'email', 'password'].filter(
                            (field) => (upsertUserRecord as any)[field]
                        ) as unknown as any[])
                    )}
                    ON CONFLICT (id) DO UPDATE SET
                        name = EXCLUDED.name,
                        role = EXCLUDED.role,
                        email = EXCLUDED.email,
                        password = EXCLUDED.password,
                        updated_at = NOW()
                    RETURNING id, name, role, email, created_at, updated_at, deleted_at;
                `

                let deletedPermissions: DatabasePermission[] = []
                if (permissionsToDelete?.length) {
                    deletedPermissions = await sql<DatabasePermission[]>`
                        DELETE FROM users_permission
                        WHERE user_id = ${user[0].id} AND permission_id IN (
                            ${sql.unsafe(permissionsToDelete.map((permission) => `'${permission}'`).join(', '))}
                        )
                        RETURNING permissionId;
                    `
                }

                let insertedPermissions: DatabasePermission[] = []
                if (permissionsToInsert?.length) {
                    insertedPermissions = await sql`
                        INSERT INTO users_permission ${sql(
                            permissionsToInsert.map((permission) => ({
                                user_id: user[0].id,
                                permission_id: permission,
                            })),
                            'user_id',
                            'permission_id'
                        )}
                        ON CONFLICT (user_id, permission_id) DO NOTHING
                        RETURNING permission_id;
                    `
                }

                return { user, deletedPermissions, insertedPermissions }
            })
        sql.end()

        const formatPermissions = (permission: DatabasePermission) => ({
            id: permission.permissionid,
        })

        return {
            user: (user as unknown as DatabaseUser[]).map(formatFromDatabase),
            deletedPermissions: deletedPermissions.map(formatPermissions),
            insertedPermissions: insertedPermissions.map(formatPermissions),
        }
    } catch (error) {
        convertIfPostgresError(error)
        console.error('Error upserting user:', error)
        throw error
    }
}
