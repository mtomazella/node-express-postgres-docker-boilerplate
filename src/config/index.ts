import * as dotenv from 'dotenv'

dotenv.config()

interface Config {
    port: number
    nodeEnv: string
    postgres: {
        user: string
        password: string
        host: string
        port: number
        database: string
    }
    auth: {
        hashSaltRounds: number
        jwtSecret: string
        jwtExpirationSeconds: string
        refreshTokenExpirationSeconds: string
        refreshTokenTimeNotCreateNewSeconds: string
    }
}

if (!process.env.POSTGRES_PASSWORD) {
    throw new Error('POSTGRES_PASSWORD environment variable is required')
}

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required')
}

const config: Config = {
    port: Number(process.env.PORT) ?? 3000,
    nodeEnv: process.env.NODE_ENV ?? 'development',
    postgres: {
        user: process.env.POSTGRES_USER ?? 'pylon',
        password: process.env.POSTGRES_PASSWORD,
        host: process.env.POSTGRES_HOST ?? 'localhost',
        port: Number(process.env.POSTGRES_PORT) ?? 5432,
        database: process.env.POSTGRES_DB ?? 'pylon',
    },
    auth: {
        hashSaltRounds: Number(process.env.HASH_SALT_ROUNDS ?? 10),
        jwtSecret: process.env.JWT_SECRET,
        jwtExpirationSeconds: process.env.JWT_EXPIRATION_SEC ?? '3600', // 1 hour
        refreshTokenExpirationSeconds:
            process.env.REFRESH_TOKEN_EXPIRATION_SEC ?? '604800', // 7 days
        refreshTokenTimeNotCreateNewSeconds:
            process.env.REFRESH_TOKEN_TIME_NOT_CREATE_NEW_SEC ?? '3600', // 1 hour
    },
}

export default config
