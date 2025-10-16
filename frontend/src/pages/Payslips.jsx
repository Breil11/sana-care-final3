import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { DollarSign, Plus, FileText, Download } from 'lucide-react';

export default function Payslips() {
  const [payslips, setPayslips] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    user_id: '',
    period_start: '',
    period_end: ''
  });
  const { axiosInstance, user } = useAuth();

  useEffect(() => {
    fetchPayslips();
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, []);

  const fetchPayslips = async () => {
    try {
      const response = await axiosInstance.get('/payslips');
      setPayslips(response.data);
    } catch (error) {
      toast.error('Échec du chargement des fiches de paie');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axiosInstance.get('/users');
      setUsers(response.data.filter(u => u.status === 'approved' && u.role !== 'admin'));
    } catch (error) {
      console.error('Failed to fetch users');
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/payslips/generate', null, {
        params: formData
      });
      toast.success('Fiche de paie générée');
      setOpen(false);
      setFormData({ user_id: '', period_start: '', period_end: '' });
      fetchPayslips();
    } catch (error) {
      const message = error.response?.data?.detail || 'Échec de la génération';
      toast.error(message);
    }
  };

  if (loading) {
    return (
      <Layout title="Fiches de paie">
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Fiches de paie">
      <div className="space-y-6">
        {/* Generate Button (Admin only) */}
        {user?.role === 'admin' && (
          <div className="flex justify-end">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="btn-gold" data-testid="generate-payslip-button">
                  <Plus size={20} className="mr-2" />
                  Générer fiche de paie
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white" data-testid="payslip-dialog">
                <DialogHeader>
                  <DialogTitle className="text-amber-900">Générer fiche de paie</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleGenerate} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="user_id">Professionnel</Label>
                    <Select
                      value={formData.user_id}
                      onValueChange={(value) => setFormData({ ...formData, user_id: value })}
                    >
                      <SelectTrigger data-testid="payslip-user-select">
                        <SelectValue placeholder="Sélectionner un professionnel" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map(u => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.first_name} {u.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="period_start">Début période</Label>
                    <Input
                      id="period_start"
                      type="date"
                      value={formData.period_start}
                      onChange={(e) => setFormData({ ...formData, period_start: e.target.value })}
                      required
                      data-testid="payslip-start-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="period_end">Fin période</Label>
                    <Input
                      id="period_end"
                      type="date"
                      value={formData.period_end}
                      onChange={(e) => setFormData({ ...formData, period_end: e.target.value })}
                      required
                      data-testid="payslip-end-input"
                    />
                  </div>
                  <Button type="submit" className="w-full btn-gold" data-testid="submit-payslip-button">
                    Générer
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {/* Payslips List */}
        <div className="space-y-4" data-testid="payslips-list">
          {payslips.length === 0 ? (
            <Card className="glass-card border-amber-200">
              <CardContent className="py-12 text-center text-gray-500">
                Aucune fiche de paie trouvée
              </CardContent>
            </Card>
          ) : (
            payslips.map((payslip) => (
              <Card key={payslip.id} className="glass-card border-amber-200" data-testid={`payslip-card-${payslip.id}`}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-amber-900">
                    <div className="flex items-center">
                      <FileText className="mr-2" size={24} />
                      <span>Période: {payslip.period_start} - {payslip.period_end}</span>
                    </div>
                    <Button variant="outline" size="sm" className="border-amber-600 text-amber-700">
                      <Download size={16} className="mr-1" />
                      Télécharger
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Heures totales</p>
                      <p className="text-2xl font-bold text-blue-700" data-testid={`payslip-hours-${payslip.id}`}>
                        {payslip.total_hours.toFixed(1)}h
                      </p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Montant brut</p>
                      <p className="text-2xl font-bold text-green-700" data-testid={`payslip-gross-${payslip.id}`}>
                        {payslip.gross_amount.toFixed(2)} €
                      </p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Commission (7%)</p>
                      <p className="text-2xl font-bold text-orange-700" data-testid={`payslip-commission-${payslip.id}`}>
                        {payslip.commission_amount.toFixed(2)} €
                      </p>
                    </div>
                    <div className="bg-amber-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Montant net</p>
                      <p className="text-2xl font-bold text-amber-700" data-testid={`payslip-net-${payslip.id}`}>
                        {payslip.net_amount.toFixed(2)} €
                      </p>
                    </div>
                  </div>
                  
                  {/* Services List */}
                  <div className="mt-4">
                    <h4 className="font-semibold text-amber-900 mb-2">Détail des services</h4>
                    <div className="space-y-2">
                      {payslip.services_list.map((service, idx) => (
                        <div key={idx} className="flex justify-between text-sm bg-white p-2 rounded border border-amber-200">
                          <span>{service.date} - {service.service_type} ({service.hours}h)</span>
                          <span className="font-semibold">{service.amount.toFixed(2)} €</span>
                        </div>
                      ))}
                    </div>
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