require('dotenv').config()

const fs = require('fs')
const bcrypt = require('bcrypt')

const permissions = require('./permissionGroups')

const userSourceFileName = process.env.USER_SOURCE_FILE_NAME || 'users.test'
const userSource = require(`./${userSourceFileName}.json`)

let saltRounds = process.env.PASSWORD_HASH_SALT_ROUNDS
if (!saltRounds) {
    console.error(
        'PASSWORD_HASH_SALT_ROUNDS is not set in the environment variables.'
    )
    process.exit(1)
}
saltRounds = parseInt(saltRounds, 10)

const main = async () => {
    let userCount = 1
    let userQuery = `INSERT INTO users (id, name, role, email, password) VALUES\n`
    let permissionQuery = `INSERT INTO users_permission (user_id, permission_id) VALUES\n`

    for (const user of userSource) {
        if (!user.permissionGroups || !user.permissionGroups.length) {
            user.permissionGroups = []
        }

        let userPermissions = []
        for (const permissionGroup of user.permissionGroups) {
            if (permissions[permissionGroup]) {
                userPermissions.push(...permissions[permissionGroup])
            } else if (permissions.allPermissions.includes(permissionGroup)) {
                userPermissions.push(permissionGroup)
            } else {
                console.warn(
                    `Permission group "${permissionGroup}" not found for user "${user.email}"`
                )
            }
        }

        userPermissions = [...new Set(userPermissions)]

        const hashedPassword = bcrypt.hashSync(user.password, saltRounds)

        userQuery += `(${userCount}, '${user.name}', '${user.role}', '${user.email}', '${hashedPassword}'),\n`
        for (const permission of userPermissions) {
            permissionQuery += `(${userCount}, '${permission}'),\n`
        }
        userCount++
    }

    userQuery = userQuery.slice(0, -2) + ';\n\n'
    permissionQuery = permissionQuery.slice(0, -2) + ';\n\n'

    const outputFile = await fs.promises.open(`./database/users.sql`, 'w')
    await outputFile.write(userQuery)
    await outputFile.write(permissionQuery)
    await outputFile.write(
        `SELECT setval ('users_id_seq',(SELECT COALESCE(MAX(id), 0) + 1 FROM users), false);`
    )
    await outputFile.close()
    if (process.env.DELETE_USER_SOURCE_FILE === '1') {
        await fs.promises.rm(`./database/${userSourceFileName}.json`)
    }
}

main()
