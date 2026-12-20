import React from "react";
import { goBack } from "../../src/navigation/routes";
import { useCurrentUser, useSession } from "../../src/providers/SessionProvider";
import { ProfileScreen } from "../../src/screens/ProfileScreen";

export default function SettingsRoute() {
  const user = useCurrentUser();
  const { logout, setUser } = useSession();
  return <ProfileScreen user={user} onLogout={logout} onUserUpdated={setUser} onBack={goBack} />;
}
