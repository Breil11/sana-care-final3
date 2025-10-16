import React, { useState } from 'react';
import { useAuth } from '../App';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { UserPlus, Mail, Lock, User, Phone, MapPin } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
    role: 'nurse'
  });
  const [loading, setLoading] = useState(false);
  const { axiosInstance } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axiosInstance.post('/auth/register', formData);
      toast.success('Inscription réussie! Attendez l\'approbation de l\'administrateur.');
      navigate('/login');
    } catch (error) {
      const message = error.response?.data?.detail || 'Échec de l\'inscription';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8 fade-in">
          <h1 className="text-5xl font-bold text-amber-700 mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
            Sana-Care
          </h1>
          <p className="text-lg text-amber-600">Rejoignez notre équipe</p>
        </div>

        <Card className="glass-card border-amber-200 shadow-xl" data-testid="register-card">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-amber-800">
              <UserPlus className="inline mr-2 mb-1" size={28} />
              Inscription
            </CardTitle>
            <CardDescription className="text-center">
              Créez votre compte professionnel
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name" className="text-amber-900">Prénom</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-amber-600" size={20} />
                    <Input
                      id="first_name"
                      name="first_name"
                      placeholder="Jean"
                      value={formData.first_name}
                      onChange={handleChange}
                      required
                      className="pl-10 border-amber-300"
                      data-testid="register-firstname-input"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_name" className="text-amber-900">Nom</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-amber-600" size={20} />
                    <Input
                      id="last_name"
                      name="last_name"
                      placeholder="Dupont"
                      value={formData.last_name}
                      onChange={handleChange}
                      required
                      className="pl-10 border-amber-300"
                      data-testid="register-lastname-input"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-amber-900">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-amber-600" size={20} />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="jean.dupont@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="pl-10 border-amber-300"
                    data-testid="register-email-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-amber-900">Mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-amber-600" size={20} />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="pl-10 border-amber-300"
                    data-testid="register-password-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-amber-900">Téléphone</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-amber-600" size={20} />
                  <Input
                    id="phone"
                    name="phone"
                    placeholder="+33 6 12 34 56 78"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="pl-10 border-amber-300"
                    data-testid="register-phone-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="text-amber-900">Adresse</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-amber-600" size={20} />
                  <Input
                    id="address"
                    name="address"
                    placeholder="123 Rue de la Santé, Paris"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    className="pl-10 border-amber-300"
                    data-testid="register-address-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role" className="text-amber-900">Rôle</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value })}
                  data-testid="register-role-select"
                >
                  <SelectTrigger className="border-amber-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nurse">Infirmier(ère)</SelectItem>
                    <SelectItem value="caregiver">Aide-soignant(e)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                className="w-full btn-gold text-lg py-6"
                disabled={loading}
                data-testid="register-submit-button"
              >
                {loading ? 'Inscription...' : 'S\'inscrire'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Déjà un compte ?{' '}
                <Link to="/login" className="text-amber-700 hover:text-amber-900 font-semibold" data-testid="login-link">
                  Se connecter
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}