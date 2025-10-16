import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import Layout from '../components/Layout';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { UserCheck, UserX, Clock } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { axiosInstance } = useAuth();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axiosInstance.get('/users');
      setUsers(response.data);
    } catch (error) {
      toast.error('Échec du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      await axiosInstance.post(`/users/${userId}/approve`);
      toast.success('Utilisateur approuvé');
      fetchUsers();
    } catch (error) {
      toast.error('Échec de l\'approbation');
    }
  };

  const handleReject = async (userId) => {
    try {
      await axiosInstance.post(`/users/${userId}/reject`);
      toast.success('Utilisateur rejeté');
      fetchUsers();
    } catch (error) {
      toast.error('Échec du rejet');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'bg-orange-500 text-white',
      approved: 'bg-green-500 text-white',
      rejected: 'bg-red-500 text-white'
    };
    return (
      <Badge className={variants[status]} data-testid={`status-${status}`}>
        {status === 'pending' ? 'En attente' : status === 'approved' ? 'Approuvé' : 'Rejeté'}
      </Badge>
    );
  };

  const getRoleBadge = (role) => {
    return (
      <Badge className="bg-amber-500 text-white">
        {role === 'nurse' ? 'Infirmier' : role === 'caregiver' ? 'Aide-soignant' : 'Admin'}
      </Badge>
    );
  };

  if (loading) {
    return (
      <Layout title="Gestion des utilisateurs">
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Gestion des utilisateurs">
      <div className="space-y-4" data-testid="users-list">
        {users.length === 0 ? (
          <Card className="glass-card border-amber-200">
            <CardContent className="py-12 text-center text-gray-500">
              Aucun utilisateur trouvé
            </CardContent>
          </Card>
        ) : (
          users.map((user) => (
            <Card key={user.id} className="glass-card border-amber-200" data-testid={`user-card-${user.id}`}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    {user.profile_photo ? (
                      <img 
                        src={`${process.env.REACT_APP_BACKEND_URL}${user.profile_photo}`} 
                        alt={`${user.first_name} ${user.last_name}`}
                        className="w-16 h-16 rounded-full border-2 border-amber-400"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-amber-200 flex items-center justify-center">
                        <span className="text-2xl font-bold text-amber-700">
                          {user.first_name[0]}{user.last_name[0]}
                        </span>
                      </div>
                    )}
                    
                    <div>
                      <h3 className="text-lg font-semibold text-amber-900" data-testid={`user-name-${user.id}`}>
                        {user.first_name} {user.last_name}
                      </h3>
                      <p className="text-sm text-gray-600" data-testid={`user-email-${user.id}`}>{user.email}</p>
                      <p className="text-sm text-gray-600">{user.phone}</p>
                      <div className="flex gap-2 mt-2">
                        {getRoleBadge(user.role)}
                        {getStatusBadge(user.status)}
                      </div>
                    </div>
                  </div>

                  {user.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleApprove(user.id)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                        data-testid={`approve-button-${user.id}`}
                      >
                        <UserCheck size={16} className="mr-1" />
                        Approuver
                      </Button>
                      <Button
                        onClick={() => handleReject(user.id)}
                        variant="destructive"
                        data-testid={`reject-button-${user.id}`}
                      >
                        <UserX size={16} className="mr-1" />
                        Rejeter
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </Layout>
  );
}