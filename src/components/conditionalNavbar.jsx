"use client";

import { usePathname } from "next/navigation";
import Navbar from "./navbar";

export default function ConditionalNavbar() {
  const pathname = usePathname();


  // Hide navbar for dashboard pages, membership page, and other full-screen pages
  const shouldHideNavbar = 
    pathname.startsWith("/dashboard") || 
    pathname === "/membership" ||
    pathname === "/members-portal" ||
    pathname === "/members-login" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/payment-status";

  // Hide navbar for dashboard and membership-related pages
 
  if (shouldHideNavbar) return null;

  return <Navbar />;
}
