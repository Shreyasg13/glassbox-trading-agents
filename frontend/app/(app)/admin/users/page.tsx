"use client";

import { UserList } from "@/components/admin/UserList";
import { useAuth } from "@/lib/auth";

/** Admin: every account, when it signed up and last signed in. */
export default function UsersPage() {
  const { token, role } = useAuth();
  if (role !== "admin" || !token) return <p className="py-sp10 text-center text-[13px] text-t3">This page is for administrators.</p>;
  return (
    <div className="flex flex-col gap-sp5">
      <h1 className="text-[22px] font-extrabold tracking-tight text-t1">Users</h1>
      <UserList token={token} />
    </div>
  );
}
