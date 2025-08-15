import { IncludeOptionalPassword, User } from 'type/entity'
import { ActivationStatusFilter } from 'type/general'
import {
    createPostgresClient,
    generateGeneralFuzzyClause,
    generateSpecificFuzzyClause,
    validateListParams,
} from '..'
import { DatabaseUser, formatFromDatabase } from '.'

export const list = async (params: {
    id?: number
    generalFuzzy?: {
        value?: string
        fields?: Array<'name' | 'role' | 'email'>
    }
    fuzzy?: {
        name?: string
        role?: string
        email?: string
    }
    includePermissions?: boolean
    includePassword?: boolean
    activationStatus: ActivationStatusFilter
    page: number
    limit: number
}): Promise<{
    data: IncludeOptionalPassword<User>[]
    count: {
        page: number
        total: number
    }
    page: number
    limit: number
}> => {
    validateListParams(params)

    const {
        id,
        page,
        generalFuzzy,
        fuzzy,
        limit,
        includePermissions,
        includePassword,
        activationStatus,
    } = params

    const sql = createPostgresClient()

    const { hasGeneralFuzzy, generalFuzzyClause } = generateGeneralFuzzyClause({
        sql,
        fields: generalFuzzy?.fields ?? [],
        value: generalFuzzy?.value ?? '',
        tablePrefix: 'u.',
    })

    const { hasSpecificFuzzy, specificFuzzyClause } =
        generateSpecificFuzzyClause({
            sql,
            fields: fuzzy ?? {},
            tablePrefix: 'u.',
        })

    const query = await sql<(DatabaseUser & { total_count: number })[]>`
        SELECT  
            u.id,
            u.name,
            u.role,
            u.email,
            ${includePassword ? sql`u.password,` : sql``}
            u.created_at,
            u.updated_at,
            u.deleted_at,
            COUNT(*) OVER() AS total_count
            ${
                includePermissions
                    ? sql`
                    ,
                    ARRAY_REMOVE(ARRAY_AGG(p.id), NULL) AS permissions
                `
                    : sql``
            }
        FROM users u 
        ${
            includePermissions
                ? sql`
                LEFT JOIN users_permission up ON up.user_id = u.id
                LEFT JOIN permission p ON p.id = up.permission_id
            `
                : sql``
        }
        WHERE 1 = 1 
            ${id ? sql`AND u.id = ${id}` : sql``}
            ${
                hasGeneralFuzzy
                    ? sql`AND ( 
                        ${generalFuzzyClause}
                    )
                `
                    : sql``
            }
            ${
                hasSpecificFuzzy
                    ? sql`AND ( 
                        ${specificFuzzyClause}
                    )
                `
                    : sql``
            }
            ${
                activationStatus === 'all'
                    ? sql``
                    : activationStatus === 'active'
                      ? sql`AND u.deleted_at IS NULL`
                      : sql`AND u.deleted_at IS NOT NULL`
            }
        ${
            includePermissions
                ? sql`
                GROUP BY u.id
            `
                : sql``
        }
        LIMIT ${limit} OFFSET ${(page - 1) * limit};
    `
    sql.end()

    return {
        count: {
            page: query.length,
            total: Number(query[0]?.total_count ?? 0),
        },
        data: query.map(formatFromDatabase),
        page,
        limit,
    }
}
