"use client";

import { useAuthStore } from "@/stores/auth.store";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { LogOut, Building, User, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

export function Header() {
  const { user, organization, logout } = useAuthStore();
  const router = useRouter();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : "U";

  return (
    <header className="w-full h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Top Left Profile Modal & Org Badge */}
      <div className="flex items-center gap-4">
        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 border border-indigo-500/30 hover:border-indigo-500/60 transition-all">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-indigo-600/30 text-indigo-200 font-bold">{userInitial}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 bg-slate-900 border-slate-800 text-slate-100 p-2" align="start">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-semibold leading-none text-slate-100 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-indigo-400" />
                    {user.email}
                  </p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                    <Building className="w-3 h-3 text-slate-500" />
                    {organization?.name || "Organization"}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuItem className="text-xs text-slate-300 flex items-center justify-between py-2">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Role
                </span>
                <span className="font-medium text-emerald-400 uppercase tracking-wider">{user.role}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-400 focus:text-red-300 focus:bg-red-950/40 cursor-pointer font-medium"
              >
                <LogOut className="w-4 h-4 mr-2" /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <div className="flex flex-col">
          <span className="text-sm font-bold text-white tracking-wide">Contractor</span>
          {organization && (
            <span className="text-xs text-indigo-400 font-medium">{organization.name}</span>
          )}
        </div>

        <nav className="ml-6 flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/documents")}
            className="text-xs text-slate-300 hover:text-white hover:bg-slate-900"
          >
            Documents
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/deadlines")}
            className="text-xs text-slate-300 hover:text-white hover:bg-slate-900"
          >
            Deadlines &amp; Renewals
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/flags")}
            className="text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 font-medium"
          >
            Risk Flags
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/chat")}
            className="text-xs text-indigo-400 hover:text-indigo-300 hover:bg-indigo-950/40 font-semibold"
          >
            Cited Q&amp;A
          </Button>
        </nav>
      </div>

      {/* Top Right Actions */}
      <div className="flex items-center gap-3">
        {user && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-slate-300 text-xs"
          >
            <LogOut className="w-3.5 h-3.5 mr-1.5 text-red-400" />
            Logout
          </Button>
        )}
      </div>
    </header>
  );
}
