import React from "react";
import { Redirect } from "expo-router";
import { useSession } from "../src/providers/SessionProvider";

/** Link không khớp màn nào → về Bảng tin, chưa đăng nhập thì về màn đăng nhập. */
export default function NotFoundRoute() {
  const { user } = useSession();
  return <Redirect href={user ? "/" : "/login"} />;
}
