'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function MembersPage() {
  const [members, setMembers] = useState([]);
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
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchMembers = async (pageNumber = 1) => {
    const res = await fetch(`/api/member?page=${pageNumber}&limit=10`);
    const data = await res.json();
    setMembers(data.members);
    setTotalPages(data.totalPages);
  };

  useEffect(() => {
    fetchMembers(page);
  }, [page]);

  const handleDelete = async (id) => {
    await fetch(`/api/member/${id}`, { method: 'DELETE' });
    fetchMembers(page);
  };

  const handleEdit = (member) => {
    setEditId(member._id);
    setEditData(member);
  };

  const handleSave = async () => {
    const res = await fetch(`/api/member/${editId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editData),
    });
    const updated = await res.json();
    setMembers(members.map((m) => (m._id === editId ? updated.member : m)));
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
    });
    setPage(1); // always show newest on first page
    fetchMembers(1);
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Members Management</h1>

      {/* Create New Member */}
      <div className="border p-4 rounded mb-6">
        <h2 className="font-semibold mb-2">Create New Member</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
          {Object.keys(newMember).map((key) => (
            <Input
              key={key}
              placeholder={key}
              value={newMember[key]}
              onChange={(e) => setNewMember({ ...newMember, [key]: e.target.value })}
            />
          ))}
        </div>
        <Button onClick={handleCreate}>Add Member</Button>
      </div>

      {/* List of Members */}
      <div className="space-y-4">
        {members.map((member) => (
          <div key={member._id} className="border p-4 rounded flex justify-between items-start flex-wrap gap-2">
            {editId === member._id ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full">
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
              <div className="w-full">
                    <p className="font-semibold">{member.fullName}</p>
                    <p className="text-sm text-gray-500">Email: {member.email}</p>
                    <p className="text-sm text-gray-500">Phone: {member.phone}</p>
                    <p className="text-sm text-gray-500">Role: {member.role || 'N/A'}</p>
                    <p className="text-sm text-gray-500">
                      Signup Date: {new Date(member.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>

              </div>
            )}
            <div className="flex space-x-2 mt-2">
              {editId === member._id ? (
                <Button size="sm" onClick={handleSave}>Save</Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => handleEdit(member)}>Edit</Button>
              )}
              <Button size="sm" variant="destructive" onClick={() => handleDelete(member._id)}>Delete</Button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <Button
          variant="outline"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          Previous
        </Button>
        <span>Page {page} of {totalPages}</span>
        <Button
          variant="outline"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
