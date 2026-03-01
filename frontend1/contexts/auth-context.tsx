"use client";

import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, userType: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updatedUser: User) => void;
  isLoading: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  wallet: {
    balance: number;
  };
  memberSince?: string;
  phone: string;
  preferences?: {
    favoriteCoffee?: string;
    preferredMilk?: string;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      router.push("/");
    } else {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []); // Removed `router` from dependencies to prevent unnecessary re-renders

  const login = async (email: string, password: string, userType: string) => {
    try {
      // MOCK LOGIN FOR UI TESTING WITHOUT BACKEND
      const role = userType.toLowerCase() === "admin" ? "admin" : "customer";

      const data = {
        token: `mock-token-${role}`,
        user: {
          id: `mock-id-${role}`,
          name: role === "admin" ? "Mock Admin" : "Mock Customer",
          email: email || "test@example.com",
          role: role,
          wallet: { balance: role === "admin" ? 0 : 500 },
          phone: "555-0199",
        }
      };

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user as User);

      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (error) {
      console.log("Login error:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);

      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const updateUser = (updatedUser: Partial<User>) => {
    if (user) {
      const newUser: User = {
        ...user,
        ...updatedUser,
        wallet: {
          balance: updatedUser.wallet?.balance ?? user.wallet.balance,
        },
      };

      setUser(newUser);
      localStorage.setItem("user", JSON.stringify(newUser));
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
