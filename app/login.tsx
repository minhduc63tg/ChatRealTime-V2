import React from "react";
import { useSession } from "../src/providers/SessionProvider";
import { AuthScreen } from "../src/screens/AuthScreen";

export default function LoginRoute() {
  const { login } = useSession();
  return <AuthScreen onLogin={login} />;
}
