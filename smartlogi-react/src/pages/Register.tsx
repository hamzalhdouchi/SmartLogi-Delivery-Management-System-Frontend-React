import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { registerUser, clearError } from '../store/slices/authSlice'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'
import { Mail, Lock, User, ArrowRight, Package, Phone, Building } from 'lucide-react'

export default function Register() {
    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        adresse: '',
        password: '',
        confirmPassword: '',
    })
    const [validationErrors, setValidationErrors] = useState<any>({})

    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { loading, error } = useAppSelector((state) => state.auth)

    const validate = () => {
        const errors: any = {}
        if (!formData.nom) errors.nom = 'Ce champ est requis'
        if (!formData.prenom) errors.prenom = 'Ce champ est requis'
        if (!formData.email) errors.email = 'Ce champ est requis'
        else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Email invalide'
        if (!formData.password) errors.password = 'Ce champ est requis'
        else if (formData.password.length < 6) errors.password = 'Minimum 6 caractères'
        if (formData.password !== formData.confirmPassword) {
            errors.confirmPassword = 'Les mots de passe ne correspondent pas'
        }
        setValidationErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        dispatch(clearError())
        if (!validate()) return

        const result = await dispatch(registerUser({
            nom: formData.nom,
            prenom: formData.prenom,
            email: formData.email,
            telephone: formData.telephone,
            adresse: formData.adresse,
            password: formData.password,
        }))

        if (registerUser.fulfilled.match(result)) {
            navigate('/manager')
        }
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value })
        if (validationErrors[e.target.id]) {
            setValidationErrors({ ...validationErrors, [e.target.id]: null })
        }
    }

    return (
        <div className="w-full">
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
                    <Package className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-slate-900">SmartLogi</h1>
            </div>

            <Card variant="glass" className="p-8 backdrop-blur-xl">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">
                        Créer un compte
                    </h2>
                    <p className="text-slate-500 mt-2">
                        Rejoignez-nous pour gérer vos livraisons
                    </p>
                </div>

                {error && (
                    <div className="mb-6 rounded-xl bg-red-50 border border-red-100 p-4 flex items-start gap-3">
                        <div className="h-5 w-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-red-600 text-xs">!</span>
                        </div>
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            id="prenom"
                            label="Prénom"
                            type="text"
                            placeholder="Jean"
                            value={formData.prenom}
                            onChange={handleInputChange}
                            error={validationErrors.prenom}
                            icon={<User className="h-4 w-4" />}
                        />
                        <Input
                            id="nom"
                            label="Nom"
                            type="text"
                            placeholder="Dupont"
                            value={formData.nom}
                            onChange={handleInputChange}
                            error={validationErrors.nom}
                            icon={<User className="h-4 w-4" />}
                        />
                    </div>

                    <Input
                        id="email"
                        label="Email"
                        type="email"
                        placeholder="jean.dupont@email.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        error={validationErrors.email}
                        icon={<Mail className="h-4 w-4" />}
                    />

                    <Input
                        id="telephone"
                        label="Téléphone"
                        type="tel"
                        placeholder="+33 6 12 34 56 78"
                        value={formData.telephone}
                        onChange={handleInputChange}
                        error={validationErrors.telephone}
                        icon={<Phone className="h-4 w-4" />}
                    />

                    <Input
                        id="adresse"
                        label="Adresse"
                        type="text"
                        placeholder="123 Rue de Paris, 75001 Paris"
                        value={formData.adresse}
                        onChange={handleInputChange}
                        error={validationErrors.adresse}
                        icon={<Building className="h-4 w-4" />}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            id="password"
                            label="Mot de passe"
                            type="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleInputChange}
                            error={validationErrors.password}
                            icon={<Lock className="h-4 w-4" />}
                        />
                        <Input
                            id="confirmPassword"
                            label="Confirmer"
                            type="password"
                            placeholder="••••••••"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            error={validationErrors.confirmPassword}
                            icon={<Lock className="h-4 w-4" />}
                        />
                    </div>

                    <div className="flex items-start gap-3 pt-2">
                        <input
                            type="checkbox"
                            id="terms"
                            className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="terms" className="text-sm text-slate-600">
                            J'accepte les{' '}
                            <a href="#" className="text-blue-600 hover:underline">conditions d'utilisation</a>
                            {' '}et la{' '}
                            <a href="#" className="text-blue-600 hover:underline">politique de confidentialité</a>
                        </label>
                    </div>

                    <Button type="submit" className="w-full" size="lg" isLoading={loading} glow>
                        Créer mon compte
                        <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                </form>

                <p className="text-center text-slate-500 text-sm mt-8">
                    Déjà un compte ?{' '}
                    <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
                        Se connecter
                    </Link>
                </p>
            </Card>
        </div>
    )
}
