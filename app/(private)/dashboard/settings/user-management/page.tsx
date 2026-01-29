"use client";

import { useState, useMemo } from "react";
import { User, RoleFilter } from "./_types";
import { useUserManagement } from "./_hooks/use-user-management";
import { Header } from "./_components/header";
import { Filters } from "./_components/filters";
import { UserTable } from "./_components/user-table";
import { UserFormModal } from "./_components/user-form-modal";

export default function UserManagementPage() {
  const { users, isLoading, saveUser, deleteUser } = useUserManagement();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<RoleFilter>("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    if (!users) return [];
    let filtered = users;

    if (filterRole !== "all") {
      filtered = filtered.filter((user) => user.role === filterRole);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (user) =>
          user.email.toLowerCase().includes(query) ||
          user.first_name.toLowerCase().includes(query) ||
          user.last_name.toLowerCase().includes(query) ||
          (user.department && user.department.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [users, filterRole, searchQuery]);

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  return (
    <>
      <Header onAddUser={openCreateModal} />

      <Filters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filterRole={filterRole}
        setFilterRole={setFilterRole}
      />

      <UserTable
        users={filteredUsers}
        isLoading={isLoading}
        onEdit={openEditModal}
        onDelete={deleteUser}
      />

      <UserFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={saveUser}
        initialData={editingUser}
      />
    </>
  );
}
