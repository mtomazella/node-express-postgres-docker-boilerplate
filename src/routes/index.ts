import { Router } from 'express'
import { login } from './login'
import { authMiddleware } from 'middleware/auth'
import { userRouter } from './user'
import { refresh } from './refresh'

export const router = Router()

router.get('/', (req, res) => {
    res.json({ message: 'Hello World' })
})

router.post('/login', login)
router.post('/refresh', refresh)

const privateRouter = Router()
privateRouter.use(authMiddleware)
router.use(privateRouter)

privateRouter.use('/user', userRouter)
