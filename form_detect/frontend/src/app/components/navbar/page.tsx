"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightFromBracket,
  faCircleQuestion,
  faCircleUser,
  faHouse,
  faCircleInfo,
  faAddressBook,
  faBlog,
  faClockRotateLeft,
  faRocket,
  faBusinessTime,
  faKey,
  faUserLock,
  faUserPlus,
  faBars,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { useAuth } from "@/app/components/AuthProvider/page";
import { clearAuthTokenCookie } from "@/lib/auth-cookie";
import { API_BASE_URL, resolveAssetUrl } from "@/services/api";

type NavItem = {
  id: number;
  name: string;
  link: string;
  image: IconDefinition;
};

function Navbar() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });
      await fetch("/api/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("token");
      clearAuthTokenCookie();
      window.location.href = "/login";
    }
  };

  const navItems: NavItem[] = [
    { id: 1, name: "Home", link: "/profile/home", image: faHouse },
    { id: 2, name: "Analyze", link: "/profile/analyze", image: faBusinessTime },
    { id: 3, name: "History", link: "/profile/history", image: faClockRotateLeft },
    { id: 4, name: "About", link: "/profile/about", image: faCircleInfo },
    { id: 5, name: "Opportunities", link: "/profile/opportunities", image: faRocket },
    { id: 6, name: "Blog", link: "/profile/blog", image: faBlog },
    { id: 7, name: "Contact", link: "/profile/contactus", image: faAddressBook },
  ];

  const publicNavItems: NavItem[] = [
    { id: 1, name: "Home", link: "/", image: faHouse },
    { id: 2, name: "About", link: "/about", image: faCircleInfo },
    { id: 3, name: "Opportunities", link: "/opportunities", image: faRocket },
    { id: 4, name: "Blog", link: "/reviews", image: faBlog },
    { id: 5, name: "Contact", link: "/contactus", image: faAddressBook },
  ];

  const extraLinks: NavItem[] = [
    { id: 1, name: "Profile Settings", link: "/profile/setting/update", image: faCircleUser },
    { id: 2, name: "Analyze Image", link: "/profile/analyze", image: faBusinessTime },
    { id: 3, name: "History", link: "/profile/history", image: faClockRotateLeft },
    { id: 4, name: "Reset Password", link: "/profile/setting/reset-password", image: faKey },
  ];

  const authButtons: NavItem[] = [
    { id: 1, name: "Login", link: "/login", image: faUserLock },
    { id: 2, name: "Get Started", link: "/signup", image: faUserPlus },
  ];

  if (loading) {
    return (
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#E2EADF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2.5">
            <img width={40} height={40} src="/MultiDesease.svg" alt="Unvision" />
            <span className="font-bold text-lg text-[#14532D] tracking-tight">Unvision</span>
          </Link>
          <div className="h-8 w-8 rounded-full bg-[#E2EADF] animate-pulse" />
        </div>
      </header>
    );
  }

  const avatarUrl = resolveAssetUrl(user?.profilePic);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#E2EADF] text-[#172B20]">
      {user ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <Link href="/profile/home" className="flex items-center gap-2.5">
            <img width={40} height={40} src="/MultiDesease.svg" alt="Unvision" />
            <span className="font-bold text-lg text-[#14532D] tracking-tight">Unvision</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.link;
              return (
                <Link
                  key={item.id}
                  href={item.link}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-[#14532D] text-white"
                      : "text-[#647568] hover:text-[#14532D] hover:bg-[#DCFCE7]/50"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="relative flex items-center">
            <button
              type="button"
              aria-label="Open profile menu"
              aria-expanded={isOpen}
              onClick={() => setIsOpen((prev) => !prev)}
              className="flex items-center gap-2 p-1 rounded-full border border-[#E2EADF] hover:border-[#1E5631] transition cursor-pointer"
            >
              <img
                src={avatarUrl}
                className="w-9 h-9 object-cover rounded-full"
                alt="profile"
              />
            </button>

            {isOpen && (
              <div className="absolute top-14 right-0 z-50 flex flex-col w-68 p-4 bg-white shadow-xl rounded-2xl border border-[#E2EADF]">
                <div className="w-full rounded-xl bg-[#F7FAF5] border border-[#E2EADF] p-3 text-center">
                  <div className="flex justify-center">
                    <img
                      src={avatarUrl}
                      className="w-14 h-14 object-cover rounded-full border border-[#E2EADF]"
                      alt="profile"
                    />
                  </div>
                  <p className="mt-2 font-semibold text-sm text-[#172B20]">
                    {user.first_name || "User"} {user.last_name || ""}
                  </p>
                  <p className="text-xs text-[#647568] break-all">{user.email}</p>
                </div>

                <div className="mt-3 space-y-1">
                  <div className="lg:hidden space-y-1 border-b border-[#E2EADF] pb-2 mb-2">
                    {navItems.map((item) => (
                      <Link
                        key={item.id}
                        href={item.link}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#172B20] hover:bg-[#F7FAF5] hover:text-[#123B2A] rounded-lg transition"
                      >
                        <FontAwesomeIcon className="h-4 w-4 text-[#647568]" icon={item.image} />
                        <span>{item.name}</span>
                      </Link>
                    ))}
                  </div>

                  {extraLinks.map((item) => (
                    <Link
                      key={item.id}
                      href={item.link}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#172B20] hover:bg-[#F7FAF5] hover:text-[#123B2A] rounded-lg transition"
                    >
                      <FontAwesomeIcon className="h-4 w-4 text-[#647568]" icon={item.image} />
                      <span>{item.name}</span>
                    </Link>
                  ))}

                  <Link
                    href="/profile/components/Supports"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#172B20] hover:bg-[#F7FAF5] hover:text-[#123B2A] rounded-lg transition"
                  >
                    <FontAwesomeIcon className="h-4 w-4 text-[#647568]" icon={faCircleQuestion} />
                    <span>Help & Support</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition"
                  >
                    <FontAwesomeIcon className="h-4 w-4" icon={faArrowRightFromBracket} />
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2.5">
            <img width={40} height={40} src="/MultiDesease.svg" alt="Unvision" />
            <span className="font-bold text-lg text-[#14532D] tracking-tight">Unvision</span>
          </Link>

          <nav aria-label="Public navigation" className="hidden lg:flex items-center gap-1">
            {publicNavItems.map((item) => {
              const isActive = pathname === item.link;
              return (
                <Link
                  key={item.id}
                  href={item.link}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-[#123B2A] text-white"
                      : "text-[#647568] hover:text-[#123B2A] hover:bg-[#F7FAF5]"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-[#14532D] hover:bg-[#DCFCE7]/60 rounded-xl border border-[#E2EADF] transition"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl shadow-sm transition"
            >
              Get Started
            </Link>
          </div>

          <div className="lg:hidden relative flex items-center">
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={isOpen}
              onClick={() => setIsOpen((prev) => !prev)}
              className="p-2 rounded-xl border border-[#E2EADF] text-[#123B2A] hover:bg-[#F7FAF5] transition cursor-pointer"
            >
              <FontAwesomeIcon icon={isOpen ? faXmark : faBars} className="h-5 w-5" />
            </button>

            {isOpen && (
              <div className="absolute top-12 right-0 z-50 bg-white shadow-xl rounded-2xl border border-[#E2EADF] p-3 w-60">
                <ul className="flex flex-col space-y-1">
                  {publicNavItems.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={item.link}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg text-[#172B20] hover:bg-[#F7FAF5] hover:text-[#123B2A]"
                      >
                        <FontAwesomeIcon className="h-4 w-4 text-[#647568]" icon={item.image} />
                        <span>{item.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col space-y-2 mt-3 pt-3 border-t border-[#E2EADF]">
                  {authButtons.map((item) => (
                    <Link
                      key={item.id}
                      href={item.link}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition ${
                        item.link === "/signup"
                          ? "bg-[#123B2A] text-white hover:bg-[#1E5631]"
                          : "border border-[#E2EADF] text-[#123B2A] hover:bg-[#F7FAF5]"
                      }`}
                    >
                      <FontAwesomeIcon className="h-4 w-4" icon={item.image} />
                      <span>{item.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
