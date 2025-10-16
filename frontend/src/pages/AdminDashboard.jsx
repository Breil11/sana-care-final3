import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Users, UserCheck, Building2, Calendar, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const { axiosInstance } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axiosInstance.get('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      toast.error('Échec du chargement des statistiques');
    }
  };

  const statCards = stats ? [
    {
      title: 'Total Utilisateurs',
      value: stats.total_users,
      icon: Users,
      color: 'bg-blue-500',
      testId: 'stat-total-users'
    },
    {
      title: 'Approbations en attente',
      value: stats.pending_approvals,
      icon: UserCheck,
      color: 'bg-orange-500',
      testId: 'stat-pending-approvals'
    },
    {
      title: 'Établissements',
      value: stats.total_institutions,
      icon: Building2,
      color: 'bg-green-500',
      testId: 'stat-institutions'
    },
    {
      title: 'Horaires totaux',
      value: stats.total_schedules,
      icon: Calendar,
      color: 'bg-purple-500',
      testId: 'stat-schedules'
    },
    {
      title: 'Revenus (Commission 7%)',
      value: `${stats.total_revenue.toFixed(2)} €`,
      icon: DollarSign,
      color: 'bg-amber-600',
      testId: 'stat-revenue'
    },
  ] : [];

  return (
    <Layout title="Dashboard Administrateur">
      <div className="space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="glass-card border-amber-200" data-testid={stat.testId}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <div className={`${stat.color} p-2 rounded-lg`}>
                    <Icon className="text-white" size={20} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-amber-900" data-testid={`${stat.testId}-value`}>
                    {stat.value}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <Card className="glass-card border-amber-200">
          <CardHeader>
            <CardTitle className="text-amber-900">Actions rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <a
                href="/users"
                className="p-4 bg-gradient-to-br from-amber-100 to-yellow-100 rounded-xl hover:shadow-lg transition cursor-pointer"
                data-testid="quick-action-users"
              >
                <Users className="text-amber-700 mb-2" size={32} />
                <h3 className="font-semibold text-amber-900">Gérer les utilisateurs</h3>
                <p className="text-sm text-gray-600">Approuver/rejeter les inscriptions</p>
              </a>

              <a
                href="/institutions"
                className="p-4 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl hover:shadow-lg transition cursor-pointer"
                data-testid="quick-action-institutions"
              >
                <Building2 className="text-green-700 mb-2" size={32} />
                <h3 className="font-semibold text-green-900">Gérer les établissements</h3>
                <p className="text-sm text-gray-600">Ajouter/modifier des établissements</p>
              </a>

              <a
                href="/payslips"
                className="p-4 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl hover:shadow-lg transition cursor-pointer"
                data-testid="quick-action-payslips"
              >
                <DollarSign className="text-purple-700 mb-2" size={32} />
                <h3 className="font-semibold text-purple-900">Générer fiches de paie</h3>
                <p className="text-sm text-gray-600">Créer les bulletins de salaire</p>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}