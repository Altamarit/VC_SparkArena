"use client";

import React from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { Avatar } from "@/components/ui";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/ideas", label: "Ideas" },
  { href: "/duelo", label: "Duelo" },
  { href: "/ranking", label: "Ranking" },
  { href: "/perfil", label: "Perfil" },
];

interface HeaderProps {
  user: { name?: string | null; email?: string | null };
}

function HeaderRoot({ children }: { children: React.ReactNode }) {
  return React.createElement(
    "div",
    { role: "banner", className: "bg-white shadow-card sticky top-0 z-50" },
    children
  );
}

export function Header({ user }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <HeaderRoot>
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="flex flex-col">
          <span className="font-montserrat font-bold text-primary text-xl">SparkArena</span>
          <span className="text-gray-500 text-xs hidden sm:block">by Grupo Eureka</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-text-main hover:text-primary font-medium transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="relative flex items-center gap-4">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-secondary rounded-full"
          >
            <Avatar name={user.name ?? "Usuario"} size="sm" />
          </button>

          {userMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setUserMenuOpen(false)}
              />
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-card py-2 z-20 border border-gray-100">
                <Link
                  href="/perfil"
                  className="block px-4 py-2 text-text-main hover:bg-gray-50"
                  onClick={() => setUserMenuOpen(false)}
                >
                  Perfil
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="w-full text-left px-4 py-2 text-text-main hover:bg-gray-50"
                >
                  Cerrar sesión
                </button>
              </div>
            </>
          )}

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2"
            aria-label="Menú"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="md:hidden border-t border-gray-100 bg-white py-4 px-4">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="py-2 text-text-main hover:text-primary font-medium"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </HeaderRoot>
  );
}
