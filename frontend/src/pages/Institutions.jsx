import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { Building2, Plus, MapPin, Phone } from 'lucide-react';

export default function Institutions() {
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    contact: '',
    type: ''
  });
  const { axiosInstance, user } = useAuth();

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const fetchInstitutions = async () => {
    try {
      const response = await axiosInstance.get('/institutions');
      setInstitutions(response.data);
    } catch (error) {
      toast.error('Échec du chargement des établissements');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/institutions', formData);
      toast.success('Établissement créé');
      setOpen(false);
      setFormData({ name: '', address: '', contact: '', type: '' });
      fetchInstitutions();
    } catch (error) {
      toast.error('Échec de la création');
    }
  };

  if (loading) {
    return (
      <Layout title="Établissements">
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Établissements de santé">
      <div className="space-y-6">
        {/* Header with Add Button */}
        {user?.role === 'admin' && (
          <div className="flex justify-end">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="btn-gold" data-testid="add-institution-button">
                  <Plus size={20} className="mr-2" />
                  Ajouter établissement
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white" data-testid="institution-dialog">
                <DialogHeader>
                  <DialogTitle className="text-amber-900">Nouvel établissement</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      data-testid="institution-name-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Adresse</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      required
                      data-testid="institution-address-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact">Contact</Label>
                    <Input
                      id="contact"
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      required
                      data-testid="institution-contact-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Type</Label>
                    <Input
                      id="type"
                      placeholder="Hôpital, Clinique, EHPAD..."
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      required
                      data-testid="institution-type-input"
                    />
                  </div>
                  <Button type="submit" className="w-full btn-gold" data-testid="submit-institution-button">
                    Créer
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {/* Institutions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="institutions-grid">
          {institutions.length === 0 ? (
            <Card className="glass-card border-amber-200 col-span-full">
              <CardContent className="py-12 text-center text-gray-500">
                Aucun établissement trouvé
              </CardContent>
            </Card>
          ) : (
            institutions.map((institution) => (
              <Card key={institution.id} className="glass-card border-amber-200" data-testid={`institution-card-${institution.id}`}>
                <CardHeader>
                  <CardTitle className="flex items-center text-amber-900">
                    <Building2 className="mr-2" size={24} />
                    <span data-testid={`institution-name-${institution.id}`}>{institution.name}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-start text-sm text-gray-600">
                    <MapPin size={16} className="mr-2 mt-1 flex-shrink-0" />
                    <span>{institution.address}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone size={16} className="mr-2" />
                    <span>{institution.contact}</span>
                  </div>
                  <div className="mt-4">
                    <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
                      {institution.type}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}