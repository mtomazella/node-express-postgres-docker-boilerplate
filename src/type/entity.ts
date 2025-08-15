export type OptionalId<T> = T & {
    id?: string
}

export type CamelToSnake<S extends string> =
    S extends `${infer First}${infer Rest}`
        ? Rest extends Uncapitalize<Rest>
            ? `${Lowercase<First>}${CamelToSnake<Rest>}`
            : `${Lowercase<First>}_${CamelToSnake<Uncapitalize<Rest>>}`
        : S

export type DatabaseKeys<T> = {
    [K in keyof T as K extends string ? CamelToSnake<K> : K]: T[K]
}

export type IncludeDatabaseDates<T> = {
    createdAt: Date
    updatedAt: Date
    deletedAt?: Date | null
} & T

export type Permission = string

export type IncludePassword<T> = T & { password: string }
export type IncludeOptionalPassword<T> = T & { password?: string }
export type User = {
    id: number
    name: string
    role?: string
    email: string
    permissions?: Permission[]
}
