export const permissions = [
    'user:own:list',
    'user:own:password:change',
    'user:own:permission:list',
    'user:list',
    'user:upsert',
    'user:delete',
    'user:password:change',
    'user:permission:list',
    'user:permission:upsert',
]

export type Permission = (typeof permissions)[number]
