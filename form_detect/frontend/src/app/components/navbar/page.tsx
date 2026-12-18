"use client";
import Link from "next/link";
import { useState } from "react";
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
    { id: 2, name: "About", link: "/profile/about", image: faCircleInfo },
    { id: 3, name: "Contact Us", link: "/profile/contactus", image: faAddressBook },
    { id: 4, name: "Opportunities", link: "/profile/opportunities", image: faRocket },
    { id: 5, name: "Blog", link: "/profile/blog", image: faBlog },
  ];

  const publicNavItems: NavItem[] = [
    { id: 1, name: "Home", link: "/", image: faHouse },
    { id: 2, name: "About", link: "/about", image: faCircleInfo },
    { id: 3, name: "Contact Us", link: "/contactus", image: faAddressBook },
    { id: 4, name: "Opportunities", link: "/opportunities", image: faRocket },
    { id: 5, name: "Blog", link: "/reviews", image: faBlog },
  ];

  const extraLinks: NavItem[] = [
    { id: 1, name: "Profile", link: "/profile/setting/update", image: faCircleUser },
    { id: 2, name: "Analyze", link: "/profile/analyze", image: faBusinessTime },
    { id: 3, name: "History", link: "/profile/history", image: faClockRotateLeft },
    { id: 4, name: "Reset Password", link: "/profile/setting/reset-password", image: faKey },
  ];

  const authButtons: NavItem[] = [
    { id: 1, name: "Sign Up", link: "/signup", image: faUserPlus },
    { id: 2, name: "Login", link: "/login", image: faUserLock },
  ];

  if (loading) {
    return (
      <div className="bg-white relative p-2 h-20 w-full shadow-md">
        <div className="flex justify-between items-center text-sm h-full">
          <Link href="/" className="p-1">
            <img width={60} src="/MultiDesease.svg" alt="Unvision" />
          </Link>
          <FontAwesomeIcon icon={faCircleUser} className="h-6 w-6 text-gray-400 mr-2" />
        </div>
      </div>
    );
  }

  const avatarUrl = resolveAssetUrl(user?.profilePic);

  return (
    <div className="shadow-md relative z-50 bg-white text-black">
      {user ? (
        <div className="p-2 h-20 w-full">
          <div className="flex justify-between items-center text-sm h-full">
            <Link href="/profile/home" className="p-1">
              <img width={60} src="/MultiDesease.svg" alt="Unvision" />
            </Link>

            <ul className="lg:flex hidden items-center m-1">
              {navItems.map((item) => (
                <li key={item.id} className="hover:text-blue-500 hover:underline px-2 text-xl">
                  <Link href={item.link}>{item.name}</Link>
                </li>
              ))}
            </ul>

            <div className="relative flex items-center">
              <button
                type="button"
                aria-label="Open profile menu"
                onClick={() => setIsOpen((prev) => !prev)}
                className="p-1 m-1.5 w-14 flex justify-center rounded-full"
              >
                <img
                  src={avatarUrl}
                  className="w-12 h-12 object-cover rounded-full border"
                  alt="profile"
                />
              </button>

              {isOpen && (
                <div className="absolute top-16 right-0 z-50 flex flex-col w-64 p-4 bg-white shadow-xl rounded-2xl border">
                  <div className="w-full rounded-2xl bg-gray-100 p-4 text-center">
                    <div className="flex justify-center">
                      <img
                        src={avatarUrl}
                        className="w-16 h-16 object-cover rounded-full border"
                        alt="profile"
                      />
                    </div>
                    <p className="mt-2 font-semibold">
                      {user.first_name || "User"} {user.last_name || ""}
                    </p>
                    <p className="text-xs text-gray-600 break-all">{user.email}</p>
                  </div>

                  <div className="mt-3 space-y-1">
                    <div className="lg:hidden space-y-1 border-b pb-2 mb-2">
                      {navItems.map((item) => (
                        <Link
                          key={item.id}
                          href={item.link}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-2 p-2 hover:bg-gray-100 hover:text-blue-500 rounded"
                        >
                          <FontAwesomeIcon className="h-4 w-4 text-gray-600" icon={item.image} />
                          <span>{item.name}</span>
                        </Link>
                      ))}
                    </div>

                    {extraLinks.map((item) => (
                      <Link
                        key={item.id}
                        href={item.link}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2 p-2 hover:bg-gray-100 hover:text-blue-500 rounded"
                      >
                        <FontAwesomeIcon className="h-4 w-4 text-gray-600" icon={item.image} />
                        <span>{item.name}</span>
                      </Link>
                    ))}

                    <Link
                      href="/profile/components/Supports"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2 p-2 hover:bg-gray-100 hover:text-blue-500 rounded"
                    >
                      <FontAwesomeIcon className="h-4 w-4 text-gray-600" icon={faCircleQuestion} />
                      <span>Help</span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 p-2 text-left text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <FontAwesomeIcon className="h-4 w-4" icon={faArrowRightFromBracket} />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-2 h-20 w-full">
          <div className="flex justify-between items-center text-sm h-full">
            <Link href="/" className="p-1">
              <img width={60} src="/MultiDesease.svg" alt="Unvision" />
            </Link>

            <ul className="lg:flex hidden items-center m-1">
              {publicNavItems.map((item) => (
                <li key={item.id} className="hover:text-blue-500 hover:underline text-xl px-2">
                  <Link href={item.link}>{item.name}</Link>
                </li>
              ))}
            </ul>

            <div className="lg:flex hidden items-center gap-2">
              {authButtons.map((item) => (
                <Link
                  key={item.id}
                  href={item.link}
                  className="h-10 px-6 flex items-center justify-center text-md text-white font-bold bg-green-500 hover:bg-green-600 rounded-[11px] transition"
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <div className="lg:hidden relative flex items-center">
              <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="h-10 px-5 mr-2 text-[15px] font-bold bg-green-500 text-white rounded-[11px]"
              >
                Menu
              </button>

              {isOpen && (
                <div className="absolute top-14 right-0 z-50 bg-white shadow-xl rounded-xl border p-3 w-56">
                  <ul className="flex flex-col space-y-1">
                    {publicNavItems.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={item.link}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-100 hover:text-blue-500"
                        >
                          <FontAwesomeIcon className="h-4 w-4 text-gray-600" icon={item.image} />
                          <span>{item.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-col space-y-1 mt-2 pt-2 border-t">
                    {authButtons.map((item) => (
                      <Link
                        key={item.id}
                        href={item.link}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-100 hover:text-blue-500 font-semibold"
                      >
                        <FontAwesomeIcon className="h-4 w-4 text-gray-600" icon={item.image} />
                        <span>{item.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Navbar;
