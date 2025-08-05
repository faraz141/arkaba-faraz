'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function MembersPage() {
  const [activeMembers, setActiveMembers] = useState([]);
  const [expiredMembers, setExpiredMembers] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [newMember, setNewMember] = useState({
    fullName: '',
    lastName: '',
    email: '',
    phone: '',
    affiliation: '',
    password: '',
    role: '',
    billingName: '',
    billingAddress: '',
    membershipExpiry: '',
  });
  const [activePage, setActivePage] = useState(1);
  const [expiredPage, setExpiredPage] = useState(1);
  const [activeTotalPages, setActiveTotalPages] = useState(1);
  const [expiredTotalPages, setExpiredTotalPages] = useState(1);

  const fetchActiveMembers = async (pageNumber = 1) => {
    const res = await fetch(`/api/member?page=${pageNumber}&limit=10&status=active`);
    const data = await res.json();
    setActiveMembers(data.members);
    setActiveTotalPages(data.totalPages);
  };

  const fetchExpiredMembers = async (pageNumber = 1) => {
    const res = await fetch(`/api/member?page=${pageNumber}&limit=10&status=expired`);
    const data = await res.json();
    setExpiredMembers(data.members);
    setExpiredTotalPages(data.totalPages);
  };

  useEffect(() => {
    fetchActiveMembers(activePage);
  }, [activePage]);

  useEffect(() => {
    fetchExpiredMembers(expiredPage);
  }, [expiredPage]);

  const handleDelete = async (id) => {
    await fetch(`/api/member/${id}`, { method: 'DELETE' });
    fetchActiveMembers(activePage);
    fetchExpiredMembers(expiredPage);
  };

  const handleEdit = (member) => {
    setEditId(member._id);
    setEditData({
      ...member,
      membershipExpiry: member.membershipExpiry ? new Date(member.membershipExpiry).toISOString().split('T')[0] : ''
    });
  };

  const handleSave = async () => {
    const res = await fetch(`/api/member/${editId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editData),
    });
    const updated = await res.json();
    
    // Update the appropriate list based on membership status
    if (updated.member.membershipStatus === 'active' && 
        (!updated.member.membershipExpiry || new Date(updated.member.membershipExpiry) > new Date())) {
      setActiveMembers(activeMembers.map((m) => (m._id === editId ? updated.member : m)));
    } else {
      setExpiredMembers(expiredMembers.map((m) => (m._id === editId ? updated.member : m)));
    }
    setEditId(null);
  };

  const handleCreate = async () => {
    const res = await fetch('/api/member', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMember),
    });
    const created = await res.json();
    setNewMember({
      fullName: '',
      lastName: '',
      email: '',
      phone: '',
      affiliation: '',
      password: '',
      role: '',
      billingName: '',
      billingAddress: '',
      membershipExpiry: '',
    });
    setActivePage(1);
    fetchActiveMembers(1);
  };

  const getMembershipStatus = (member) => {
    if (!member.membershipExpiry) return { status: 'No expiry set', color: 'bg-gray-100 text-gray-800' };
    
    const now = new Date();
    const expiry = new Date(member.membershipExpiry);
    const daysRemaining = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
    
    if (daysRemaining < 0) {
      return { status: `Expired ${Math.abs(daysRemaining)} days ago`, color: 'bg-red-100 text-red-800' };
    } else if (daysRemaining <= 30) {
      return { status: `Expires in ${daysRemaining} days`, color: 'bg-yellow-100 text-yellow-800' };
    } else {
      return { status: `Expires in ${daysRemaining} days`, color: 'bg-green-100 text-green-800' };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const renderMemberCard = (member, isExpired = false) => {
    const membershipInfo = getMembershipStatus(member);
    
    return (
      <Card key={member._id} className={`${isExpired ? 'border-red-200 bg-red-50' : ''}`}>
        <CardContent className="p-4">
          {editId === member._id ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {Object.keys(editData).map((key) =>
                key === '_id' || key === '__v' || key === 'createdAt' ? null : (
                  <Input
                    key={key}
                    placeholder={key}
                    value={editData[key] || ''}
                    onChange={(e) => setEditData({ ...editData, [key]: e.target.value })}
                  />
                )
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{member.fullName} {member.lastName}</h3>
                  <p className="text-sm text-gray-600">{member.email}</p>
                  <p className="text-sm text-gray-600">Phone: {member.phone || 'N/A'}</p>
                  <p className="text-sm text-gray-600">Role: {member.role || 'N/A'}</p>
                  <p className="text-sm text-gray-600">Affiliation: {member.affiliation || 'N/A'}</p>
                </div>
                <Badge className={membershipInfo.color}>
                  {membershipInfo.status}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Signup Date:</span>
                  <p>{formatDate(member.createdAt)}</p>
                </div>
                <div>
                  <span className="font-medium">Expiry Date:</span>
                  <p>{formatDate(member.membershipExpiry)}</p>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex space-x-2 mt-4">
            {editId === member._id ? (
              <Button size="sm" onClick={handleSave}>Save</Button>
            ) : (
              <Button size="sm" variant="outline" onClick={() => handleEdit(member)}>Edit</Button>
            )}
            <Button size="sm" variant="destructive" onClick={() => handleDelete(member._id)}>Delete</Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Members Management</h1>

      {/* Create New Member */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Create New Member</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {Object.keys(newMember).map((key) => (
              <Input
                key={key}
                placeholder={key === 'membershipExpiry' ? 'YYYY-MM-DD' : key}
                type={key === 'membershipExpiry' ? 'date' : 'text'}
                value={newMember[key]}
                onChange={(e) => setNewMember({ ...newMember, [key]: e.target.value })}
              />
            ))}
          </div>
          <Button onClick={handleCreate}>Add Member</Button>
        </CardContent>
      </Card>

      {/* Members Tabs */}
      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="active">Active Members ({activeMembers.length})</TabsTrigger>
          <TabsTrigger value="expired">Expired Members ({expiredMembers.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="active" className="space-y-4">
          <div className="grid gap-4">
            {activeMembers.map((member) => renderMemberCard(member, false))}
          </div>
          
          {/* Active Members Pagination */}
          <div className="flex justify-center items-center gap-4 mt-6">
            <Button
              variant="outline"
              onClick={() => setActivePage((p) => Math.max(1, p - 1))}
              disabled={activePage === 1}
            >
              Previous
            </Button>
            <span>Page {activePage} of {activeTotalPages}</span>
            <Button
              variant="outline"
              onClick={() => setActivePage((p) => Math.min(activeTotalPages, p + 1))}
              disabled={activePage === activeTotalPages}
            >
              Next
            </Button>
          </div>
        </TabsContent>
        
        <TabsContent value="expired" className="space-y-4">
          <div className="grid gap-4">
            {expiredMembers.map((member) => renderMemberCard(member, true))}
          </div>
          
          {/* Expired Members Pagination */}
          <div className="flex justify-center items-center gap-4 mt-6">
            <Button
              variant="outline"
              onClick={() => setExpiredPage((p) => Math.max(1, p - 1))}
              disabled={expiredPage === 1}
            >
              Previous
            </Button>
            <span>Page {expiredPage} of {expiredTotalPages}</span>
            <Button
              variant="outline"
              onClick={() => setExpiredPage((p) => Math.min(expiredTotalPages, p + 1))}
              disabled={expiredPage === expiredTotalPages}
            >
              Next
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
