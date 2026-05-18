import jwt from 'jsonwebtoken'
import { TokenPayload } from '../interface/auth'

export const generateToken = (payload: TokenPayload,type: 'accessToken' | 'refreshToken') => {

    const isAccess = type === 'accessToken'

    const secretKey = isAccess
        ? process.env.JWT_SECRET
        : process.env.JWT_REFRESH_SECRET

    if (!secretKey) {
        throw new Error('JWT secret is missing')
    }
    const expiresIn = isAccess ? '15m' : '15d'
    const tokenPayload = isAccess
        ? payload
        : { employeeId: payload.employeeId }

    return jwt.sign(tokenPayload, secretKey, { expiresIn })
}