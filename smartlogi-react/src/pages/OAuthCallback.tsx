import { useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import { useAppDispatch } from '../store/hooks'
import { setCredentials } from '../store/slices/authSlice'

export default function OAuthCallback() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const processedRef = useRef(false)

    useEffect(() => {
        if (processedRef.current) return
        processedRef.current = true

        const code = searchParams.get('code')
        const provider = searchParams.get('provider') || 'google'

        if (code) {
            authService.exchangeOAuthCode(code, provider)
                .then((response) => {
                    dispatch(setCredentials({
                        user: response.userDetail,
                        token: response.token,
                        role: response.userDetail.role as string
                    }))
                    navigate('/manager')
                })
                .catch((error) => {
                    console.error('OAuth exchange failed', error)
                    navigate('/login')
                })
        } else {
            navigate('/login')
        }
    }, [searchParams, navigate, dispatch])

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
            <div className="text-center">
                <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mx-auto"></div>
                <p className="text-gray-600">Completing login...</p>
            </div>
        </div>
    )
}
