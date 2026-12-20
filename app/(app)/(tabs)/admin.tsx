import React from "react";
import { Redirect } from "expo-router";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { AdminScreen } from "../../../src/screens/admin/AdminScreen";

export default function AdminRoute() {
  const user = useCurrentUser();
  if (user.role !== "admin") return <Redirect href="/" />;
  return <AdminScreen user={user} />;
}
