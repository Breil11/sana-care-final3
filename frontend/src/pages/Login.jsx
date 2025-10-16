import React, { useState } from 'react';
import { useAuth } from '../App';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { Mail, Lock, LogIn } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, axiosInstance } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axiosInstance.post('/auth/login', { email, password });
      login(response.data.token, response.data.user);
      toast.success('Connexion réussie!');
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.detail || 'Échec de la connexion';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8 fade-in">
          <h1 className="text-5xl font-bold text-amber-700 mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
            Sana-Care
          </h1>
          <p className="text-lg text-amber-600">Infi As Pro</p>
        </div>

        <Card className="glass-card border-amber-200 shadow-xl" data-testid="login-card">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-amber-800">
              <LogIn className="inline mr-2 mb-1" size={28} />
              Connexion
            </CardTitle>
            <CardDescription className="text-center">
              Connectez-vous à votre compte professionnel
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-amber-900">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-amber-600" size={20} />
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-10 border-amber-300 focus:border-amber-500"
                    data-testid="login-email-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-amber-900">Mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-amber-600" size={20} />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10 border-amber-300 focus:border-amber-500"
                    data-testid="login-password-input"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full btn-gold text-lg py-6"
                disabled={loading}
                data-testid="login-submit-button"
              >
                {loading ? 'Connexion...' : 'Se connecter'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Pas encore de compte ?{' '}
                <Link to="/register" className="text-amber-700 hover:text-amber-900 font-semibold" data-testid="register-link">
                  S'inscrire
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}