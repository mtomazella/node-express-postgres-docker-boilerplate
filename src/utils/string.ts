export const stringToBoolean = (
    value: string,
    {
        undefinedIs = undefined,
    }: { undefinedIs?: boolean | undefined | null } = {}
): boolean | undefined | null => {
    if (value === undefined || value === null) {
        return undefinedIs
    }

    value = value.toLowerCase().trim()

    if (value === 'true') {
        return true
    } else if (value === 'false') {
        return false
    } else {
        throw new Error(`Invalid boolean string: ${value}`)
    }
}
